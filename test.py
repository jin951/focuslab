from manim import *

class test(Scene):
    def construct(self):
        t = Text("hello people",color=BLUE)
        self.play(Write(t))
        self.wait(2)
        self.play(Unwrite(t))