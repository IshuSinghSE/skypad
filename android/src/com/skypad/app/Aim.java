package com.skypad.app;

/** Turns the phone's rotation into a right-stick push, for gyro aiming. */
public final class Aim {
    private static final float FULL = 2.2f;   // rad/s for a full push at 100%
    private static final float QUIET = 0.03f; // slower than this is hand tremor
    private static final float FLOOR = 0.15f; // games ignore tiny stick pushes, so start above that

    /**
     * @param spin     gyroscope reading, rad/s, in the phone's own axes
     * @param gravity  gravity sensor reading, pointing up, in the same axes
     * @param rotation Surface.ROTATION_90 (1) or ROTATION_270 (3)
     * @return stick x, y in -1..1, down positive
     */
    public static float[] stick(float[] spin, float[] gravity, int rotation, float sensitivity) {
        float g = (float) Math.sqrt(gravity[0] * gravity[0] + gravity[1] * gravity[1] + gravity[2] * gravity[2]);
        if (g == 0) return new float[]{0, 0};
        // Turning is measured around true vertical, so it works however far the phone leans back.
        float turn = (spin[0] * gravity[0] + spin[1] * gravity[1] + spin[2] * gravity[2]) / g;
        float tilt = rotation == 3 ? spin[1] : -spin[1]; // around the screen's left-right axis
        return new float[]{push(-turn, sensitivity), push(-tilt, sensitivity)};
    }

    private static float push(float speed, float sensitivity) {
        float size = Math.abs(speed);
        if (size < QUIET) return 0;
        return Math.signum(speed) * Math.min(1, FLOOR + (1 - FLOOR) * size * sensitivity / FULL);
    }
}
