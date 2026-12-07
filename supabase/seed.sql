-- ─────────────────────────────────────────────────────────────
-- Game: 5 sample rounds for today so you can try it end to end.
-- They're famous places, not news. Delete them before launch:
--   delete from public.rounds where source_name = 'Sample round';
-- ─────────────────────────────────────────────────────────────
insert into public.rounds
  (play_date, position, snippet, clue, place_name, country, continent, lat, lng, headline, body, source_name)
values
(public.ist_today(), 1,
 'Thousands of visitors queue at sunrise outside a white marble mausoleum that an emperor built for his wife, on the banks of the Yamuna.',
 'Sample round: the easiest one comes first.',
 'Agra', 'India', 'Asia', 27.1751, 78.0421,
 'Sample: the Taj Mahal, Agra',
 'Rounds go from easiest to hardest. In a real puzzle this card is the news story behind the clue: what happened, why it matters, and a link to the original reporting.',
 'Sample round'),
(public.ist_today(), 2,
 'A 330-metre wrought-iron tower, once called an eyesore by the city''s artists, sparkles for five minutes every hour after dark.',
 'Sample round: a European capital.',
 'Paris', 'France', 'Europe', 48.8584, 2.2945,
 'Sample: the Eiffel Tower, Paris',
 'Every round is scored by distance: a pin within 25 km earns the full 1,000 points, and the score falls the further away you are. Hints cost points.',
 'Sample round'),
(public.ist_today(), 3,
 'Giraffes graze in a national park with a city skyline in the background, just 7 km from the centre of an East African capital.',
 null,
 'Nairobi', 'Kenya', 'Africa', -1.3733, 36.8580,
 'Sample: Nairobi National Park',
 'Stuck? Use a hint to reveal the continent, then the country. Each hint lowers the most you can score on that round.',
 'Sample round'),
(public.ist_today(), 4,
 'A 30-metre statue with outstretched arms looks down from a granite peak over beaches, a lagoon and a famous football stadium.',
 'Sample round: southern hemisphere.',
 'Rio de Janeiro', 'Brazil', 'South America', -22.9519, -43.2105,
 'Sample: Christ the Redeemer, Rio de Janeiro',
 'When you finish, share your score. Your link challenges friends to the same puzzle, and you both see who got closer, round by round.',
 'Sample round'),
(public.ist_today(), 5,
 'Bathers soak in a milky-blue geothermal lagoon on a lava field while the northern lights flicker overhead.',
 'Sample round: the hardest one comes last.',
 'Grindavík', 'Iceland', 'Europe', 63.8804, -22.4495,
 'Sample: the Blue Lagoon, near Grindavík',
 'A new puzzle drops every midnight IST. Finish it each day to build your streak.',
 'Sample round')
on conflict (play_date, position) do nothing;
