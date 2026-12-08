from types import SimpleNamespace
import threading

import numpy as np

import interview_live.preview as preview_module


def test_preview_renders_latest_frame_on_main_thread_and_accepts_enter(monkeypatch):
    calls = {}
    key_pressed = {"value": 13}

    class FakeCV2:
        WINDOW_NORMAL = 0
        FONT_HERSHEY_SIMPLEX = 0
        LINE_AA = 0

        @staticmethod
        def namedWindow(*args):
            pass

        @staticmethod
        def resizeWindow(*args):
            pass

        @staticmethod
        def rectangle(*args):
            pass

        @staticmethod
        def putText(*args):
            pass

        @staticmethod
        def imshow(window, image):
            calls["thread_id"] = threading.get_ident()
            calls["image"] = image

        @staticmethod
        def waitKey(delay):
            return key_pressed["value"]

        @staticmethod
        def destroyWindow(window):
            calls["destroyed"] = True

    monkeypatch.setattr(preview_module, "cv2", FakeCV2)
    monkeypatch.setattr(preview_module, "draw_overlay", lambda image, analysis, landmarks: image.copy())
    preview = preview_module.LivePreview()
    preview.on_frame(SimpleNamespace(image=np.ones((240, 320, 3), dtype=np.uint8)), object())

    key = preview.show("Question", 1, 1, "Speaking")
    assert key == 13
    assert calls["thread_id"] == threading.get_ident()
    assert calls["image"].shape == (240, 320, 3)
    assert preview.wait_for_enter("Question", 1, 1) is False
    key_pressed["value"] = 27
    assert preview.wait_for_enter("Question", 1, 1) is True
    key_pressed["value"] = ord("q")
    assert preview.wait_for_enter("Question", 1, 1) is True
    preview.close()
    assert calls["destroyed"] is True
