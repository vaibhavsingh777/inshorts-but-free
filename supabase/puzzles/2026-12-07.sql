-- Puzzle for 7 Dec 2026. Run in Supabase → SQL Editor.
-- Replaces the sample rounds for that day (and any test plays of them).
-- Every fact below comes from the linked article; open each link and check before publishing.

delete from public.plays  where play_date = '2026-12-07';
delete from public.rounds where play_date = '2026-12-07';

insert into public.rounds
  (play_date, position, snippet, clue, place_name, country, continent, lat, lng, headline, body, source_name, source_url)
values
-- 1 · easy · Europe
('2026-12-07', 1,
 'France''s far-right leader Marine Le Pen is due to speak at Atreju, a 10-day political festival run by Giorgia Meloni''s party, held on the site of an ancient chariot-racing stadium in the capital.',
 'The ancient stadium is the Circus Maximus.',
 'Rome', 'Italy', 'Europe', 41.8859, 12.4857,
 'Le Pen heads to Rome to court Meloni''s festival crowd',
 'Marine Le Pen, who leads the polls ahead of France''s April 2027 presidential election, was due to address Atreju, the annual festival of Giorgia Meloni''s Brothers of Italy party at Rome''s Circus Maximus, and to share a one-on-one meal with the Italian prime minister. Other guests included Romania''s George Simion and Britain''s Priti Patel. The meeting is being read as a test of whether Europe''s far-right parties can unite.',
 'Al Jazeera',
 'https://www.aljazeera.com/news/2026/12/6/le-pen-to-meet-meloni-can-europes-far-right-unite'),

-- 2 · easy-medium · Middle East
('2026-12-07', 2,
 'Britain''s MI6 chief Blaise Metreweli told a big international diplomacy forum in a Gulf capital that the risks of artificial intelligence are "potentially catastrophic" and that no country can contain them alone.',
 null,
 'Doha', 'Qatar', 'Asia', 25.2867, 51.5333,
 'MI6 chief warns of "catastrophic" AI risks at the Doha Forum',
 'Speaking at the 24th Doha Forum, MI6 chief Blaise Metreweli urged world leaders to act now on artificial intelligence. She said the agency is tracking cases where AI could help develop chemical or biological weapons, and that managing the risks needs countries to work together. The UK plans to make AI safety a priority of its G20 presidency next year.',
 'Al Jazeera',
 'https://www.aljazeera.com/news/2026/12/5/uk-spy-chief-urges-leaders-to-act-now-to-contain-risks-posed-by-ai'),

-- 3 · medium · India
('2026-12-07', 3,
 'Flyers from this northeastern city can now finish check-in, immigration and customs before they leave, then connect through Delhi to 14 international destinations without repeating any of it.',
 'The gateway to the country''s northeast, on the Brahmaputra.',
 'Guwahati', 'India', 'Asia', 26.1061, 91.5858,
 'Guwahati gets "hub and spoke" international flights via Delhi',
 'Civil Aviation Minister Ram Mohan Naidu and Assam Chief Minister Himanta Biswa Sarma launched the scheme at Guwahati''s Lokpriya Gopinath Bordoloi International Airport. Passengers clear international formalities in Guwahati and change planes in Delhi. Air India runs a daily connecting flight. Guwahati is the fourth airport in the scheme, after Varanasi, Amritsar and Ahmedabad.',
 'All India Radio',
 'https://newsonair.gov.in/civil-aviation-ministry-launches-hub-spoke-flight-operations-from-guwahati-to-14-international-destinations/'),

-- 4 · medium-hard · Africa
('2026-12-07', 4,
 'A 20-year-old batter hit 124 in a one-day international against Bangladesh, becoming the youngest player ever to score centuries in Tests, ODIs and T20Is, as the home side clinched the series.',
 'One of the oldest cricket grounds in the host country, on the Indian Ocean coast.',
 'Gqeberha', 'South Africa', 'Africa', -33.9664, 25.6103,
 'Pretorius becomes youngest to score centuries in all three formats',
 'Lhuan-dre Pretorius made 124 at St George''s Park in Gqeberha (formerly Port Elizabeth) in the second ODI against Bangladesh, aged 20 years and 252 days, beating the record held by Zimbabwe''s Brian Bennett. His 237-run stand with Tristan Stubbs rescued South Africa from 57 for 3 and set up a 123-run win that sealed the series.',
 'Al Jazeera',
 'https://www.aljazeera.com/sports/2026/12/5/lhuan-dre-pretorius-south-africa-youngest-player-century-all-formats'),

-- 5 · hard · Africa
('2026-12-07', 5,
 'A converted truck fitted with air conditioning and microphones now works as a travelling courtroom, rotating weekly between the suburbs of a capital city so residents no longer travel 13 km to the nearest magistrates'' court.',
 'A capital city in southern Africa.',
 'Budiriro, Harare', 'Zimbabwe', 'Africa', -17.9000, 30.9330,
 'Harare''s courtroom on wheels takes justice to the suburbs',
 'Zimbabwe''s Judicial Service Commission launched the mobile court in November as a pilot. Parked at Budiriro Police Station in southern Harare, it rotates between Glen View, Glen Norah, Budiriro and Southlea Park, and has handled about 200 cases so far. The commission wants mobile courts in all 10 provinces by 2030.',
 'Al Jazeera',
 'https://www.aljazeera.com/news/2026/12/7/justice-on-wheels-inside-harares-new-mobile-courtroom');
