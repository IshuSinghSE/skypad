// HID report layout adapted from MacGamepad (MIT), see THIRD_PARTY_LICENSE.txt.
package com.skypad.app;

import android.Manifest;
import android.app.Activity;
import android.app.ActivityManager;
import android.bluetooth.*;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.graphics.drawable.ColorDrawable;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.media.AudioAttributes;
import android.os.*;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputConnection;
import android.view.inputmethod.InputMethodManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.util.ArrayList;
import java.util.List;

public class MainActivity extends Activity implements SensorEventListener {
    private static final int REPORT_ID = 1, KEYS_ID = 2;
    private static final int SAVE_FILE = 2, OPEN_FILE = 3, MAX_BACKUP = 64 * 1024;
    private String backup; // waiting for the person to choose where to save it
    private static final byte[] DESCRIPTOR = bytes(
        0x05,0x01, 0x09,0x05, 0xA1,0x01, 0x85,REPORT_ID,
        // sticks: X, Y, Z, Rz (16 bit)
        0x09,0x30, 0x09,0x31, 0x09,0x32, 0x09,0x35, 0x16,0x01,0x80, 0x26,0xFF,0x7F, 0x75,0x10, 0x95,0x04, 0x81,0x02,
        // d-pad hat + padding
        0x09,0x39, 0x15,0x00, 0x25,0x07, 0x35,0x00, 0x46,0x3B,0x01, 0x65,0x14, 0x75,0x04, 0x95,0x01, 0x81,0x42,
        0x65,0x00, 0x75,0x04, 0x95,0x01, 0x81,0x03,
        // 16 buttons
        0x05,0x09, 0x19,0x01, 0x29,0x10, 0x15,0x00, 0x25,0x01, 0x75,0x01, 0x95,0x10, 0x81,0x02,
        // triggers: Rx, Ry
        0x05,0x01, 0x09,0x33, 0x09,0x34, 0x15,0x00, 0x26,0xFF,0x00, 0x75,0x08, 0x95,0x02, 0x81,0x02,
        0xC0,
        // keyboard, for typing chat messages: modifiers, reserved, six keys
        0x05,0x01, 0x09,0x06, 0xA1,0x01, 0x85,KEYS_ID,
        0x05,0x07, 0x19,0xE0, 0x29,0xE7, 0x15,0x00, 0x25,0x01, 0x75,0x01, 0x95,0x08, 0x81,0x02,
        0x75,0x08, 0x95,0x01, 0x81,0x03,
        0x15,0x00, 0x25,0x65, 0x19,0x00, 0x29,0x65, 0x75,0x08, 0x95,0x06, 0x81,0x00,
        0xC0);
    // US keyboard: characters in usage order, without and with Shift.
    private static final String PLAIN = "abcdefghijklmnopqrstuvwxyz1234567890\n\u001b\b\t -=[]\\#;'`,./";
    private static final String SHIFT = "ABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$%^&*()\0\0\0\0\0_+{}|~:\"~<>?";
    private final java.util.concurrent.ExecutorService typist = java.util.concurrent.Executors.newSingleThreadExecutor();

    private static final int ENABLE_BT = 100, SCAN_PERMISSION = 2;
    private final List<BluetoothDevice> nearby = new ArrayList<>();
    private final List<String> nearbyNames = new ArrayList<>();
    private String pairing; // address of the device we asked to pair with
    private boolean searching;
    private BluetoothDevice switching; // to connect once the current computer has let go
    // While Skypad is on screen and not connected, keep trying the last computer: it may have been asleep.
    private final Handler main = new Handler(Looper.getMainLooper());
    private final Runnable retry = new Runnable() {
        @Override public void run() {
            if (hid != null && registered && pairing == null && switching == null && !searching
                && hid.getDevicesMatchingConnectionStates(new int[]{BluetoothProfile.STATE_CONNECTING,
                    BluetoothProfile.STATE_CONNECTED, BluetoothProfile.STATE_DISCONNECTING}).isEmpty()) reconnect(false);
            main.postDelayed(this, 10000);
        }
    };

    private WebView web;
    private BluetoothAdapter adapter;
    private BluetoothHidDevice hid;
    private volatile BluetoothDevice host;
    private volatile byte[] report = neutral();
    private boolean pageReady, connected, registered;
    private List<BluetoothDevice> paired = new ArrayList<>();
    private String status = "Starting…";
    // Gyro aiming: what the screen says is pressed, plus the push from tilting the phone.
    private byte[] touched = neutral();
    private float[] gravity = {0, 0, 0}, aim = {0, 0};
    private float gyroSensitivity = 1;
    private boolean gyroWanted;
    private int battery = -1;
    private boolean charging;
    private final BroadcastReceiver power = new BroadcastReceiver() {
        @Override public void onReceive(Context c, Intent i) {
            int level = i.getIntExtra(BatteryManager.EXTRA_LEVEL, -1), scale = i.getIntExtra(BatteryManager.EXTRA_SCALE, 100);
            if (level < 0 || scale <= 0) return;
            battery = level * 100 / scale;
            charging = i.getIntExtra(BatteryManager.EXTRA_PLUGGED, 0) != 0;
            showBattery();
        }
    };

    // Follows Bluetooth being switched on or off, from our popup or from quick settings.
    private final BroadcastReceiver bluetooth = new BroadcastReceiver() {
        @Override public void onReceive(Context c, Intent i) {
            if (adapter == null) return; // Not allowed to use Bluetooth yet.
            int state = i.getIntExtra(BluetoothAdapter.EXTRA_STATE, BluetoothAdapter.ERROR);
            if (state == BluetoothAdapter.STATE_ON && hid == null) start();
            else if (state == BluetoothAdapter.STATE_TURNING_OFF) {
                if (hid != null) adapter.closeProfileProxy(BluetoothProfile.HID_DEVICE, hid);
                hid = null; host = null; registered = false; switching = null;
                show("Turn On Bluetooth, Then Tap", false);
            }
        }
    };

    private final BroadcastReceiver discovery = new BroadcastReceiver() {
        @Override public void onReceive(Context c, Intent i) {
            if (BluetoothAdapter.ACTION_DISCOVERY_FINISHED.equals(i.getAction())) { showNearby(adapter.isDiscovering()); return; } // a refresh ends one search as it starts the next
            BluetoothDevice d = i.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE);
            if (d == null) return;
            if (BluetoothDevice.ACTION_FOUND.equals(i.getAction())) {
                String name = i.getStringExtra(BluetoothDevice.EXTRA_NAME);
                if (name == null || d.getBondState() == BluetoothDevice.BOND_BONDED || nearby.contains(d) || !canHost(d)) return;
                nearby.add(d); nearbyNames.add(name); showNearby(true);
            } else if (d.getAddress().equals(pairing)) {
                int state = i.getIntExtra(BluetoothDevice.EXTRA_BOND_STATE, BluetoothDevice.BOND_NONE);
                if (state == BluetoothDevice.BOND_BONDING) return;
                pairing = null;
                if (state != BluetoothDevice.BOND_BONDED) { toast("Pairing Failed"); return; }
                // The computer needs a moment to read the controller's description before it will connect.
                web.postDelayed(() -> connectTo(d), 1500);
            }
        }
    };

    // Computers, tablets and TVs can use a controller; earbuds, watches and speakers cannot.
    private static boolean canHost(BluetoothDevice d) {
        BluetoothClass type = d.getBluetoothClass();
        if (type == null) return true;
        int major = type.getMajorDeviceClass();
        return major == BluetoothClass.Device.Major.COMPUTER || major == BluetoothClass.Device.Major.PHONE
            || major == BluetoothClass.Device.Major.UNCATEGORIZED
            || type.getDeviceClass() == BluetoothClass.Device.AUDIO_VIDEO_VIDEO_DISPLAY_AND_LOUDSPEAKER;
    }

    // Searching needs its own permission. Before Android 12 it would need location, so it is left out there.
    // A fresh search empties the list; an automatic repeat only adds to it, so rows do not move under a finger.
    private void scan(boolean fresh) {
        if (Build.VERSION.SDK_INT < 31 || adapter == null || !adapter.isEnabled()) return;
        if (checkSelfPermission(Manifest.permission.BLUETOOTH_SCAN) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.BLUETOOTH_SCAN}, SCAN_PERMISSION);
            return;
        }
        if (fresh) { nearby.clear(); nearbyNames.clear(); }
        adapter.cancelDiscovery();
        showNearby(adapter.startDiscovery());
    }

    private void stopScan() {
        if (Build.VERSION.SDK_INT >= 31 && adapter != null
            && checkSelfPermission(Manifest.permission.BLUETOOTH_SCAN) == PackageManager.PERMISSION_GRANTED) adapter.cancelDiscovery();
        searching = false;
    }

    private void showNearby(boolean searching) {
        this.searching = searching;
        web.evaluateJavascript("window.showNearby&&showNearby(" + new org.json.JSONArray(nearbyNames) + "," + searching + ")", null);
    }

    private void pair(int which) {
        if (which >= nearby.size()) return;
        BluetoothDevice d = nearby.get(which);
        stopScan(); // pairing is unreliable while searching
        pairing = d.getAddress();
        if (d.createBond()) toast("Pairing With " + nearbyNames.get(which) + "…");
        else { pairing = null; toast("Pairing Failed"); }
    }

    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        // Draw beside the camera cutout too, so the background reaches every edge instead of a black strip.
        WindowManager.LayoutParams window = getWindow().getAttributes();
        window.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        getWindow().setAttributes(window);
        getWindow().setStatusBarColor(0);
        getWindow().setNavigationBarColor(0);
        if (Build.VERSION.SDK_INT >= 30) getWindow().setDecorFitsSystemWindows(false);
        getWindow().setBackgroundDrawable(new ColorDrawable(0xFF050507));
        // Keeps the keyboard from covering the whole landscape screen with its own text box.
        web = new WebView(this) {
            @Override public InputConnection onCreateInputConnection(EditorInfo info) {
                InputConnection connection = super.onCreateInputConnection(info);
                info.imeOptions |= EditorInfo.IME_FLAG_NO_EXTRACT_UI;
                return connection;
            }
        };
        web.setBackgroundColor(0xFF050507);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true); // remembers the help overlay choice
        web.addJavascriptInterface(new Bridge(), "Pad");
        web.setWebViewClient(new WebViewClient() {
            @Override public void onPageFinished(WebView v, String url) { pageReady = true; show(status, connected); showBattery(); }
            // Only the bundled page may be shown: it has access to the Bluetooth bridge.
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
        });
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");

        registerReceiver(power, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
        registerReceiver(bluetooth, new IntentFilter(BluetoothAdapter.ACTION_STATE_CHANGED));
        IntentFilter found = new IntentFilter(BluetoothDevice.ACTION_FOUND);
        found.addAction(BluetoothAdapter.ACTION_DISCOVERY_FINISHED);
        found.addAction(BluetoothDevice.ACTION_BOND_STATE_CHANGED);
        registerReceiver(discovery, found);

        if (Build.VERSION.SDK_INT >= 31 && checkSelfPermission(Manifest.permission.BLUETOOTH_CONNECT) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.BLUETOOTH_CONNECT, Manifest.permission.BLUETOOTH_ADVERTISE}, 1);
        } else start();
    }

    @Override public void onRequestPermissionsResult(int code, String[] p, int[] result) {
        if (code == SCAN_PERMISSION) { // refusing only hides the Nearby list
            if (result.length > 0 && result[0] == PackageManager.PERMISSION_GRANTED) scan(true);
            return;
        }
        for (int r : result) if (r != PackageManager.PERMISSION_GRANTED) { show("Allow Nearby Devices in Settings", false); return; }
        if (result.length > 0) start();
    }

    private void start() {
        adapter = ((BluetoothManager) getSystemService(BLUETOOTH_SERVICE)).getAdapter();
        if (adapter == null) { show("Bluetooth Unavailable", false); return; }
        if (!adapter.isEnabled()) {
            // Apps can't switch Bluetooth on silently; Android asks with its own popup.
            show("Turn On Bluetooth, Then Tap", false);
            startActivityForResult(new Intent(BluetoothAdapter.ACTION_REQUEST_ENABLE), ENABLE_BT);
            return;
        }
        boolean ok = adapter.getProfileProxy(this, new BluetoothProfile.ServiceListener() {
            @Override public void onServiceConnected(int profile, BluetoothProfile proxy) { hid = (BluetoothHidDevice) proxy; register(); }
            @Override public void onServiceDisconnected(int profile) { hid = null; host = null; show("Bluetooth Stopped · Tap to Retry", false); }
        }, BluetoothProfile.HID_DEVICE);
        if (!ok) show("Controller Mode Not Supported", false);
    }

    private void register() {
        BluetoothHidDeviceAppSdpSettings sdp = new BluetoothHidDeviceAppSdpSettings(
            "Skypad", "Skypad gamepad", "Skypad", BluetoothHidDevice.SUBCLASS2_GAMEPAD, DESCRIPTOR);
        hid.registerApp(sdp, null, null, getMainExecutor(), new BluetoothHidDevice.Callback() {
            @Override public void onAppStatusChanged(BluetoothDevice device, boolean ok) {
                registered = ok;
                if (!ok) host = null;
                show(ok ? "Ready to Connect" : "Paused · Tap to Resume", false);
                if (ok) reconnect(true);
            }
            @Override public void onConnectionStateChanged(BluetoothDevice device, int state) {
                if (state == BluetoothProfile.STATE_CONNECTED) { host = device; getPreferences(MODE_PRIVATE).edit().putString("host", device.getAddress()).apply(); show("Connected to " + device.getName(), true); }
                else if (state == BluetoothProfile.STATE_DISCONNECTED) {
                    if (host != null && !device.equals(host)) return; // another computer's attempt ending
                    host = null; show("Not Connected", false);
                    if (switching == null) return;
                    BluetoothDevice next = switching; switching = null;
                    if (hid.connect(next)) show("Connecting to " + next.getName() + "…", false);
                }
            }
            @Override public void onGetReport(BluetoothDevice device, byte type, byte id, int size) {
                if (hid != null) hid.replyReport(device, type, id, id == KEYS_ID ? new byte[8] : report);
            }
        });
    }

    // A controller talks to one computer at a time, so let go of the current one before taking the next.
    private void connectTo(BluetoothDevice d) {
        if (hid == null) return;
        BluetoothDevice current = host;
        if (current != null && !current.equals(d)) {
            send(neutral());
            switching = d;
            if (hid.disconnect(current)) return;
            switching = null;
        }
        hid.connect(d);
    }

    private void reconnect(boolean announce) {
        String last = getPreferences(MODE_PRIVATE).getString("host", null);
        if (last == null) return;
        for (BluetoothDevice d : adapter.getBondedDevices())
            if (d.getAddress().equals(last) && hid.connect(d) && announce) show("Connecting to " + d.getName() + "…", false);
    }

    private void pickHost() {
        if (hid == null) { start(); return; }
        if (!registered) { register(); return; }
        paired = new ArrayList<>(adapter.getBondedDevices());
        org.json.JSONArray names = new org.json.JSONArray();
        String last = host != null ? host.getAddress() : getPreferences(MODE_PRIVATE).getString("host", null);
        int current = -1;
        for (BluetoothDevice d : paired) {
            if (d.getAddress().equals(last)) current = names.length();
            names.put(d.getName());
        }
        web.evaluateJavascript("window.showHosts&&showHosts(" + names + "," + current + "," + (host != null) + ")", null);
    }

    /** -1 makes the phone visible for pairing, otherwise a row of the connect list. */
    private void choose(int which) {
        if (which < 0) startActivity(new Intent(BluetoothAdapter.ACTION_REQUEST_DISCOVERABLE)
            .putExtra(BluetoothAdapter.EXTRA_DISCOVERABLE_DURATION, 120));
        else if (which < paired.size()) connectTo(paired.get(which));
    }

    private void toast(String text) { runOnUiThread(() -> Toast.makeText(this, text, Toast.LENGTH_SHORT).show()); }

    private void show(String text, boolean ok) {
        status = text; connected = ok;
        runOnUiThread(() -> {
            if (pageReady) web.evaluateJavascript("window.setStatus&&setStatus(" + org.json.JSONObject.quote(text) + "," + ok + ")", null);
        });
    }

    private void send(byte[] next) {
        report = next;
        BluetoothDevice to = host;
        if (hid != null && to != null) hid.sendReport(to, REPORT_ID, next);
    }

    private void showBattery() {
        runOnUiThread(() -> {
            if (pageReady && battery >= 0) web.evaluateJavascript("window.setBattery&&setBattery(" + battery + "," + charging + ")", null);
        });
    }

    /** Sends the touch controls with the gyro push added to the right stick. */
    private synchronized void emit() {
        byte[] r = touched.clone();
        for (int i = 0; i < 2; i++) {
            int at = 4 + i * 2, value = (short) ((r[at] & 0xff) | (r[at + 1] << 8));
            put(r, at, Math.max(-32767, Math.min(32767, value + (int) (aim[i] * 32767))));
        }
        if (!java.util.Arrays.equals(r, report)) send(r);
    }

    private synchronized void setGyro(boolean on, float sensitivity) {
        gyroSensitivity = sensitivity;
        if (on == gyroWanted) return;
        gyroWanted = on;
        SensorManager sensors = (SensorManager) getSystemService(SENSOR_SERVICE);
        if (on) {
            for (int type : new int[]{Sensor.TYPE_GYROSCOPE, Sensor.TYPE_GRAVITY}) {
                Sensor sensor = sensors.getDefaultSensor(type);
                if (sensor == null) { toast("This Phone Has No Gyro"); return; }
                sensors.registerListener(this, sensor, SensorManager.SENSOR_DELAY_GAME);
            }
        } else {
            sensors.unregisterListener(this);
            aim = new float[]{0, 0};
            emit();
        }
    }

    @Override public synchronized void onSensorChanged(SensorEvent e) {
        if (e.sensor.getType() == Sensor.TYPE_GRAVITY) { gravity = e.values.clone(); return; }
        if (!gyroWanted) return;
        aim = Aim.stick(e.values, gravity, getWindowManager().getDefaultDisplay().getRotation(), gyroSensitivity);
        emit();
    }

    @Override public void onAccuracyChanged(Sensor sensor, int accuracy) { }

    private void key(BluetoothDevice to, int modifier, int usage) {
        hid.sendReport(to, KEYS_ID, bytes(modifier, 0, usage, 0, 0, 0, 0, 0));
        SystemClock.sleep(12);
        hid.sendReport(to, KEYS_ID, new byte[8]);
        SystemClock.sleep(12);
    }

    private class Bridge {
        /** Types the message on the computer, then presses Return. */
        @JavascriptInterface public void type(String text) {
            typist.execute(() -> {
                BluetoothDevice to = host;
                if (hid == null || to == null) { toast("Not Connected"); return; }
                boolean skipped = false;
                for (char c : text.replace('\u2019', '\'').replace('\u201c', '"').replace('\u201d', '"').toCharArray()) {
                    int plain = PLAIN.indexOf(c), shifted = c == 0 ? -1 : SHIFT.indexOf(c);
                    if (plain < 0 && shifted < 0) { skipped = true; continue; }
                    key(to, plain < 0 ? 2 : 0, 4 + (plain < 0 ? shifted : plain));
                }
                key(to, 0, 0x28);
                if (skipped) toast("Some Characters Can\u2019t Be Typed");
            });
        }
        @JavascriptInterface public void keyboard(boolean on) {
            runOnUiThread(() -> {
                InputMethodManager keys = (InputMethodManager) getSystemService(INPUT_METHOD_SERVICE);
                if (on) { web.requestFocus(); keys.showSoftInput(web, 0); }
                else { keys.hideSoftInputFromWindow(web.getWindowToken(), 0); hideSystemBars(); }
            });
        }
        /** "buttons,hat,lx,ly,rx,ry,lt,rt" */
        @JavascriptInterface public void send(String state) {
            String[] f = state.split(",");
            byte[] r = new byte[13];
            for (int i = 0; i < 4; i++) put(r, i * 2, (int) (Math.max(-1, Math.min(1, Float.parseFloat(f[2 + i]))) * 32767));
            r[8] = (byte) Integer.parseInt(f[1]);
            put(r, 9, Integer.parseInt(f[0]));
            r[11] = (byte) (Integer.parseInt(f[6]) * 255);
            r[12] = (byte) (Integer.parseInt(f[7]) * 255);
            synchronized (MainActivity.this) { touched = r; emit(); }
        }
        @JavascriptInterface public void vibrate(int ms) {
            // Sent as game vibration, so the "touch feedback" switch doesn't silence it. Very short pulses can't be felt.
            ((Vibrator) getSystemService(VIBRATOR_SERVICE)).vibrate(
                VibrationEffect.createOneShot(Math.max(25, ms), VibrationEffect.DEFAULT_AMPLITUDE),
                new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_GAME).build());
        }
        // Android's screen pinning: no status bar, home or back until the person unpins.
        @JavascriptInterface public void lock(boolean on) {
            runOnUiThread(() -> { if (on) startLockTask(); else if (locked()) stopLockTask(); });
        }
        @JavascriptInterface public boolean locked() {
            return ((ActivityManager) getSystemService(ACTIVITY_SERVICE)).getLockTaskModeState() != ActivityManager.LOCK_TASK_MODE_NONE;
        }
        // Lowers this window's brightness only; the phone's own setting is untouched.
        @JavascriptInterface public void dim(boolean on) {
            runOnUiThread(() -> {
                WindowManager.LayoutParams window = getWindow().getAttributes();
                float level = on ? 0f : WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_NONE;
                if (window.screenBrightness != level) { window.screenBrightness = level; getWindow().setAttributes(window); }
            });
        }
        @JavascriptInterface public void toast(String text) { MainActivity.this.toast(text); }
        @JavascriptInterface public void gyro(boolean on, float sensitivity) { setGyro(on, sensitivity); }
        @JavascriptInterface public void exportFile(String json) {
            runOnUiThread(() -> {
                backup = json;
                pickFile(new Intent(Intent.ACTION_CREATE_DOCUMENT).setType("application/json")
                    .putExtra(Intent.EXTRA_TITLE, "skypad-layouts.json"), SAVE_FILE);
            });
        }
        @JavascriptInterface public void importFile() {
            // Any type: some file apps do not label a .json file as JSON, and the page checks what it reads.
            runOnUiThread(() -> pickFile(new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*"), OPEN_FILE));
        }
        @JavascriptInterface public void connect() { runOnUiThread(MainActivity.this::pickHost); }
        @JavascriptInterface public void pick(int which) { runOnUiThread(() -> choose(which)); }
        @JavascriptInterface public void scan(boolean fresh) { runOnUiThread(() -> MainActivity.this.scan(fresh)); }
        @JavascriptInterface public void stopScan() { runOnUiThread(MainActivity.this::stopScan); }
        @JavascriptInterface public void pair(int which) { runOnUiThread(() -> MainActivity.this.pair(which)); }
    }

    private void pickFile(Intent intent, int request) {
        // Screen pinning blocks other apps, the file picker included.
        if (((ActivityManager) getSystemService(ACTIVITY_SERVICE)).getLockTaskModeState() != ActivityManager.LOCK_TASK_MODE_NONE) {
            toast("Turn Off Screen Lock First"); return;
        }
        try { startActivityForResult(intent.addCategory(Intent.CATEGORY_OPENABLE), request); }
        catch (android.content.ActivityNotFoundException e) { toast("No File App Found"); }
    }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        if (request == ENABLE_BT) {
            return; // The bluetooth receiver carries on once it is on.
        }
        if (result != RESULT_OK || data == null || data.getData() == null) return;
        android.net.Uri file = data.getData();
        if (request == SAVE_FILE) {
            try (java.io.OutputStream out = getContentResolver().openOutputStream(file, "wt")) {
                out.write(backup.getBytes(java.nio.charset.StandardCharsets.UTF_8));
                toast("Layouts Saved");
            } catch (Exception e) { toast("Couldn\u2019t Save the File"); }
        } else if (request == OPEN_FILE) {
            try (java.io.InputStream in = getContentResolver().openInputStream(file)) {
                java.io.ByteArrayOutputStream bytes = new java.io.ByteArrayOutputStream();
                byte[] chunk = new byte[4096];
                for (int n; (n = in.read(chunk)) > 0 && bytes.size() <= MAX_BACKUP; ) bytes.write(chunk, 0, n);
                String text = bytes.size() > MAX_BACKUP ? "" : bytes.toString("UTF-8");
                web.evaluateJavascript("window.restoreLayout&&restoreLayout(" + org.json.JSONObject.quote(text) + ")",
                    ok -> toast("true".equals(ok) ? "Layouts Restored" : "Not a Skypad Layout File"));
            } catch (Exception e) { toast("Couldn\u2019t Open the File"); }
        }
    }

    private long backAt;

    // One accidental back swipe must not close the controller mid-game.
    @Override public void onBackPressed() {
        long now = SystemClock.elapsedRealtime();
        if (backAt != 0 && now - backAt < 2000) { super.onBackPressed(); return; }
        backAt = now;
        Toast.makeText(this, "Swipe Back Again to Exit", Toast.LENGTH_SHORT).show();
    }

    // Android drops the gamepad registration when the app leaves the screen, so take it back.
    @Override protected void onResume() {
        super.onResume();
        if (hid != null && !registered) register();
    }

    @Override protected void onPause() {
        setGyro(false, gyroSensitivity);
        super.onPause();
    }

    @Override protected void onStart() {
        super.onStart();
        main.postDelayed(retry, 10000);
    }

    // Closing the device list ends its repeating search; nothing should search while Skypad is off screen.
    @Override protected void onStop() {
        main.removeCallbacks(retry);
        web.evaluateJavascript("document.getElementById('hosts').close()", null);
        stopScan();
        super.onStop();
    }

    @Override public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) hideSystemBars();
        else { // never leave a button held or the camera turning on the computer
            setGyro(false, gyroSensitivity);
            synchronized (this) { touched = neutral(); send(neutral()); }
        }
    }

    // The status bar would otherwise cover the connect button and swallow its taps.
    private void hideSystemBars() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c == null) return;
            c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            c.hide(WindowInsets.Type.systemBars());
        } else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
            | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION);
    }

    @Override protected void onDestroy() {
        setGyro(false, gyroSensitivity);
        unregisterReceiver(power);
        unregisterReceiver(bluetooth);
        stopScan();
        unregisterReceiver(discovery);
        send(neutral());
        if (hid != null) { hid.unregisterApp(); adapter.closeProfileProxy(BluetoothProfile.HID_DEVICE, hid); }
        super.onDestroy();
    }

    private static byte[] neutral() { byte[] r = new byte[13]; r[8] = 15; return r; }
    private static void put(byte[] r, int at, int v) { r[at] = (byte) v; r[at + 1] = (byte) (v >> 8); }
    private static byte[] bytes(int... v) { byte[] b = new byte[v.length]; for (int i = 0; i < v.length; i++) b[i] = (byte) v[i]; return b; }
}
