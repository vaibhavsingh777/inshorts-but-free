-- Puzzle for 8 Dec 2026. Run in Supabase → SQL Editor.
-- Theme: world politics, five continents, easiest → hardest.
-- Every fact below comes from the linked articles; open each link and check before publishing.
-- Coordinates are city centres (Wikipedia / GeoNames); full points within 25 km anyway.

delete from public.plays  where play_date = '2026-12-08';
delete from public.rounds where play_date = '2026-12-08';

insert into public.rounds
  (play_date, position, snippet, clue, place_name, country, continent, lat, lng, headline, body, source_name, source_url)
values
-- 1 · easy · Asia
('2026-12-08', 1,
 'A ten-nation regional economic bloc held its summit in this sprawling capital beneath snowy mountains, as the host nation endured months of war and sanctions.',
 'The host''s currency is the rial, and its language is written in a modified Arabic script but isn''t Arabic.',
 'Tehran', 'Iran', 'Asia', 35.6892, 51.3890,
 'Iran hosts ECO summit, adopts Tehran Declaration amid war',
 'Iran hosted the 18th summit of the Economic Cooperation Organization in Tehran on 3–4 December, about ten months into its war with the United States and Israel. President Masoud Pezeshkian called for rethinking collective cooperation amid sanctions and rivalries, while saying Iran stays open to dialogue. Pakistan''s Prime Minister Shehbaz Sharif offered to host new Iran–US talks in Islamabad. Leaders adopted a Tehran Declaration on the bloc''s 2035 economic goals. For Tehran, the summit was a chance to show it is not isolated.',
 'Al Jazeera',
 'https://www.aljazeera.com/news/2026/12/4/iran-seeks-collective-cooperation-as-it-hosts-eco-summit-months-into-war'),

-- 2 · medium · South America
('2026-12-08', 2,
 'South America''s main trade bloc held its summit at its headquarters in this capital, on the north shore of a wide river estuary, across the water from a much bigger capital.',
 'The host is a small, mate-drinking republic wedged between two giant neighbours.',
 'Montevideo', 'Uruguay', 'South America', -34.8836, -56.1819,
 'Milei takes Mercosur helm as clash with Lula exposes rift',
 'Argentina''s President Javier Milei took over the rotating presidency of Mercosur from Uruguay''s Yamandú Orsi at the bloc''s summit in Montevideo on 4 December. It was his first in-person encounter with Brazil''s Luiz Inácio Lula da Silva since Lula''s re-election, and the two did not greet each other. Milei argued members should be free to sign trade deals outside the bloc; Brazil warned it could review internal rules if partners did. The rift raises questions about the cohesion of South America''s largest trade bloc.',
 'MercoPress',
 'https://en.mercopress.com/2026/12/04/mercosur-summit-opens-in-montevideo-with-lula-and-milei-at-the-same-table'),

-- 3 · medium-hard · Europe (not a capital)
('2026-12-08', 3,
 'Foreign ministers from 57 states met in a lakeside city in the Italian-speaking south of a famously neutral, multilingual Alpine country that chairs Europe''s largest security body this year.',
 'It isn''t the capital: it sits on a glacial lake shared with a neighbour, with palm trees below the mountains.',
 'Lugano', 'Switzerland', 'Europe', 46.0037, 8.9511,
 'OSCE ministers meet in Lugano with 2027 chair still unsettled',
 'Ministers and senior officials from the 57 participating states of the Organization for Security and Co-operation in Europe met in Lugano on 3–4 December for the 33rd OSCE Ministerial Council, chaired by Switzerland''s Ignazio Cassis. Talks centred on the war in Ukraine. States adopted the organisation''s unified budget for 2026, the first in five years, but the question of who chairs the OSCE in 2027 was not yet settled, with talks continuing in Vienna. Switzerland''s year in charge ends on 31 December.',
 'OSCE',
 'https://www.osce.org/chairpersonship/670179'),

-- 4 · hard · Oceania
('2026-12-08', 4,
 'Japan''s foreign minister met Pacific island counterparts at a regional body''s headquarters in this rainy South Pacific capital, in an island nation known for rugby and sugar cane.',
 'The country sits close to the 180° meridian, and its currency is called the dollar.',
 'Suva', 'Fiji', 'Oceania', -18.1416, 178.4419,
 'Japan and Pacific Islands Forum ministers meet in Suva, oppose coercion',
 'Japan and members of the Pacific Islands Forum held a ministerial meeting in Suva on 4 December to prepare for the next Pacific Islands Leaders Meeting. Japanese Foreign Minister Toshimitsu Motegi co-chaired with Palau''s Minister of State Gustav Aitaro. The chair''s summary opposed unilateral changes to the status quo by force or coercion, and ministers confirmed the leaders'' summit will be held in Yokohama on 20–22 July 2027. The meeting reflects growing competition for influence across the Pacific.',
 'Ministry of Foreign Affairs of Japan',
 'https://www.mofa.go.jp/a_o/ocn/pageite_000001_00004.html'),

-- 5 · hardest · Africa
('2026-12-08', 5,
 'A West African president won a third term in this country''s election. Its capital sits on an island at the mouth of the river that gives mainland Africa''s smallest country its shape.',
 'The country is almost entirely surrounded by one French-speaking neighbour.',
 'Banjul', 'Gambia', 'Africa', 13.4549, -16.5790,
 'Gambia''s Barrow wins third term against split opposition',
 'Gambia''s President Adama Barrow won a third term, according to provisional results announced by the Independent Electoral Commission on 6 December, a day after the vote. Barrow took about 39% against roughly 34% for veteran opposition leader Ousainou Darboe, with turnout near 69%, facing six challengers from a divided opposition. Voters'' main worries were food prices, power cuts and youth unemployment, which push many young people to attempt migration to Europe.',
 'AP via PBS NewsHour',
 'https://www.pbs.org/newshour/world/gambian-president-adama-barrow-secures-third-term');
