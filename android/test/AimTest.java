import com.skypad.app.Aim;

/** Run: ./test/run.sh */
public class AimTest {
    static void check(boolean ok, String name) { if (!ok) { System.out.println("FAIL " + name); System.exit(1); } }
    public static void main(String[] args) {
        // Held upright in landscape, natural top to the left (rotation 90): up is the phone's +x.
        float[] up = {9.8f, 0, 0};
        float[] still = Aim.stick(new float[]{0, 0, 0}, up, 1, 1);
        check(still[0] == 0 && still[1] == 0, "still phone does not move");
        float[] left = Aim.stick(new float[]{1, 0, 0}, up, 1, 1);
        check(left[0] < -0.3f && Math.abs(left[1]) < 0.01f, "turning left aims left");
        float[] tiltUp = Aim.stick(new float[]{0, -1, 0}, up, 1, 1);   // about screen right (-y)
        check(tiltUp[1] < -0.3f && Math.abs(tiltUp[0]) < 0.01f, "tilting up aims up");
        float[] flipped = Aim.stick(new float[]{-1, 0, 0}, new float[]{-9.8f, 0, 0}, 3, 1);
        check(flipped[0] < -0.3f, "turning left aims left with the phone the other way round");
        float[] leanBack = Aim.stick(new float[]{.707f, 0, .707f}, new float[]{6.9f, 0, 6.9f}, 1, 1);
        check(leanBack[0] < -0.3f, "turning left still works with the phone leaned back");
        check(Math.abs(Aim.stick(new float[]{1, 0, 0}, up, 1, 2)[0]) > Math.abs(left[0]), "sensitivity raises output");
        check(Aim.stick(new float[]{50, 0, 0}, up, 1, 2)[0] == -1, "output is clamped");
        check(Aim.stick(new float[]{.01f, 0, 0}, up, 1, 1)[0] == 0, "hand tremor is ignored");
        System.out.println("aim tests passed");
    }
}
