"""Checks for the single-file build and the two separate player seats."""
import unittest
import build


class BoothBuild(unittest.TestCase):
    def test_output_matches_source(self):
        self.assertEqual(build.TARGET.read_bytes(), build.bundle())

    def test_all_actions_are_unique(self):
        a, b = build.controls()
        self.assertEqual(a["keys"], ["KeyA", "KeyD", "KeyW", "KeyF"])
        self.assertEqual(b["keys"], ["ArrowLeft", "ArrowRight", "ArrowUp", "KeyL"])
        self.assertEqual([a["names"][2], b["names"][2]], ["W", "↑"])

    def test_rejects_a_shared_keyboard_key(self):
        with self.assertRaises(ValueError):
            build.controls([build.SEATS[0], build.SEATS[0]])

    def test_missing_player_and_missing_jump_are_rejected(self):
        with self.assertRaises(ValueError):
            build.controls(build.SEATS[:1])
        with self.assertRaises(ValueError):
            build.controls([build.SEATS[0], build.SEATS[1][1:]])

    def test_offline_entry_point(self):
        html = build.bundle().decode("utf8")
        self.assertIn("connect-src 'none'", html)
        self.assertIn('lang="en"', html)
        for name in build.PARTS:
            self.assertNotIn("/*" + name + "*/", html)
        for fragment in ["/*seat-controls*/", "https://", "http://", "<audio", "fetch("]:
            self.assertNotIn(fragment, html)


if __name__ == "__main__":
    unittest.main(verbosity=2)
