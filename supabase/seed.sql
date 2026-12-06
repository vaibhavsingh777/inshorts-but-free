-- Optional: a short "how this works" brief so the app isn't empty on day one.
-- Delete these rows once you add real stories:
--   delete from public.stories where source_name is null;

insert into public.stories (position, headline, body) values
(1, 'Welcome. This is the whole app.',
 'Every morning you get a short, finite brief of the day''s most important Indian and world news. Each story is about a hundred neutral words, written to tell you what happened and why it matters, without clickbait. There are no ads, no popups and no infinite feed. Swipe up on your phone, or press J or the down arrow on a laptop, to move to the next story.'),
(2, 'Every story links to its source.',
 'Summaries are short on purpose, so each card links to the original article at the newspaper that reported it. If a story matters to you, tap the source link at the bottom of the card and read the full reporting there. Supporting the journalists who did the work is part of the point.'),
(3, 'It ends. That is the feature.',
 'When you reach the last card, you are done for the day. There is nothing more to scroll. Close the app and get on with your morning. A new brief appears every day by 8 AM IST.'),
(4, 'Tell me what to fix.',
 'This is an early pilot built in public. At the end of every brief there is a small box where you can tell me one thing to improve. I read every message, and the next version of the app will be shaped by what readers actually say.');
