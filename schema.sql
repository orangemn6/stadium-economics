-- Stadium Economics Database Schema
-- Creates tables for tracking stadium costs, subsidies, and team performance

-- Drop tables if they exist (for re-initialization)
DROP TABLE IF EXISTS team_stats;
DROP TABLE IF EXISTS stadiums;

-- Stadiums table: Core stadium information and financial data
CREATE TABLE stadiums (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  team TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  latitude REAL NOT NULL,
  longitude REAL NOT NULL,
  opened_year INTEGER NOT NULL,
  total_cost INTEGER NOT NULL, -- Total construction cost in USD
  public_subsidy INTEGER NOT NULL, -- Public contribution in USD
  policy_note TEXT -- Description of funding mechanism
);

-- Team performance stats by year
CREATE TABLE team_stats (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  stadium_id INTEGER NOT NULL,
  year INTEGER NOT NULL,
  wins INTEGER NOT NULL,
  losses INTEGER NOT NULL,
  FOREIGN KEY (stadium_id) REFERENCES stadiums(id)
);

-- Insert stadium data with realistic economic figures
INSERT INTO stadiums (name, team, city, state, latitude, longitude, opened_year, total_cost, public_subsidy, policy_note) VALUES
('Allegiant Stadium', 'Las Vegas Raiders', 'Las Vegas', 'NV', 36.0909, -115.1833, 2020, 1900000000, 750000000, 'Hotel Tax Revenue Bonds - $750M public contribution'),
('SoFi Stadium', 'Los Angeles Rams/Chargers', 'Los Angeles', 'CA', 33.9535, -118.3392, 2020, 5500000000, 0, 'Privately financed - No direct public subsidy'),
('Mercedes-Benz Stadium', 'Atlanta Falcons', 'Atlanta', 'GA', 33.7554, -84.4006, 2017, 1600000000, 700000000, 'Hotel-Motel Tax + Bonds - $700M public contribution'),
('U.S. Bank Stadium', 'Minnesota Vikings', 'Minneapolis', 'MN', 44.9738, -93.2581, 2016, 1130000000, 498000000, 'State appropriation + Minneapolis contribution - $498M public'),
('Levi''s Stadium', 'San Francisco 49ers', 'Santa Clara', 'CA', 37.4032, -121.9698, 2014, 1300000000, 220000000, 'Stadium Authority + City loans - $220M public contribution');

-- Insert team performance data (wins/losses since stadium opening)
-- Las Vegas Raiders (Allegiant Stadium, opened 2020)
INSERT INTO team_stats (stadium_id, year, wins, losses) VALUES
(1, 2020, 8, 8),  -- 2020 season
(1, 2021, 10, 7), -- 2021 season
(1, 2022, 6, 11), -- 2022 season
(1, 2023, 8, 9),  -- 2023 season
(1, 2024, 4, 13); -- 2024 season

-- Los Angeles Rams/Chargers (SoFi Stadium, opened 2020) - Using Rams data
INSERT INTO team_stats (stadium_id, year, wins, losses) VALUES
(2, 2020, 10, 6),  -- 2020 season
(2, 2021, 12, 5),  -- 2021 season (Super Bowl winners)
(2, 2022, 5, 12),  -- 2022 season
(2, 2023, 10, 7),  -- 2023 season
(2, 2024, 10, 7);  -- 2024 season

-- Atlanta Falcons (Mercedes-Benz Stadium, opened 2017)
INSERT INTO team_stats (stadium_id, year, wins, losses) VALUES
(3, 2017, 10, 6),  -- 2017 season
(3, 2018, 7, 9),   -- 2018 season
(3, 2019, 7, 9),   -- 2019 season
(3, 2020, 4, 12),  -- 2020 season
(3, 2021, 7, 10),  -- 2021 season
(3, 2022, 7, 10),  -- 2022 season
(3, 2023, 7, 10),  -- 2023 season
(3, 2024, 8, 9);   -- 2024 season

-- Minnesota Vikings (U.S. Bank Stadium, opened 2016)
INSERT INTO team_stats (stadium_id, year, wins, losses) VALUES
(4, 2016, 8, 8),   -- 2016 season
(4, 2017, 13, 3),  -- 2017 season
(4, 2018, 8, 7),   -- 2018 season
(4, 2019, 10, 6),  -- 2019 season
(4, 2020, 7, 9),   -- 2020 season
(4, 2021, 8, 9),   -- 2021 season
(4, 2022, 13, 4),  -- 2022 season
(4, 2023, 7, 10),  -- 2023 season
(4, 2024, 14, 3);  -- 2024 season

-- San Francisco 49ers (Levi's Stadium, opened 2014)
INSERT INTO team_stats (stadium_id, year, wins, losses) VALUES
(5, 2014, 8, 8),   -- 2014 season
(5, 2015, 5, 11),  -- 2015 season
(5, 2016, 2, 14),  -- 2016 season
(5, 2017, 6, 10),  -- 2017 season
(5, 2018, 4, 12),  -- 2018 season
(5, 2019, 13, 3),  -- 2019 season
(5, 2020, 6, 10),  -- 2020 season
(5, 2021, 10, 7),  -- 2021 season
(5, 2022, 13, 4),  -- 2022 season
(5, 2023, 12, 5),  -- 2023 season
(5, 2024, 6, 11);  -- 2024 season