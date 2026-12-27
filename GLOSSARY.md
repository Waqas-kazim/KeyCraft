# KeyCraft

An offline-first Linux desktop touch-typing tutor that teaches US QWERTY through a structured curriculum.

## Language

**Curriculum**:
The ordered sequence of **Lessons** that teaches touch-typing across the keyboard.
_Avoid_: Course, syllabus, track

**Lesson**:
A thematic unit in the **Curriculum** focused on a specific set of keys, composed of an ordered list of **Drills**.
_Avoid_: Module, unit, chapter

**Drill**:
A single typing exercise within a **Lesson** with a target text to type and a **Mastery** threshold to meet.
_Avoid_: Exercise, level, stage, test

**Attempt**:
A completed execution of a **Drill** by the learner, capturing their typing performance and whether it met **Mastery** (abandoned runs are discarded).
_Avoid_: Session, run, try

**Mastery**:
The persistent passed state of a **Drill**—earned once an **Attempt** meets its accuracy and speed targets and retained across later replays—or of a **Lesson** once all of its **Drills** have achieved **Mastery**.
_Avoid_: Completion, pass, unlock

**Finger Zone**:
The assignment of a specific finger to each key on the keyboard, used to guide touch-typing posture.
_Avoid_: Hand guide, key color

**Weak Key**:
An expected key on which the learner made wrong keystrokes during an **Attempt**, surfaced in the summary for focused practice.
_Avoid_: Problem key, missed key, error key
