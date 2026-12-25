ALTER TABLE todos ADD COLUMN due TEXT NOT NULL DEFAULT '';
ALTER TABLE todos ADD COLUMN category TEXT NOT NULL DEFAULT '其他' CHECK(category IN ('课程作业','复习备考','个人安排','其他'));
ALTER TABLE todos ADD COLUMN priority TEXT NOT NULL DEFAULT '中' CHECK(priority IN ('高','中','低'));
