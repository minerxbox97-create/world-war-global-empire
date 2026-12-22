CREATE TABLE IF NOT EXISTS players(
 id BIGSERIAL PRIMARY KEY, bale_user_id TEXT UNIQUE NOT NULL, username TEXT,
 display_name TEXT NOT NULL DEFAULT 'Commander', language TEXT NOT NULL DEFAULT 'fa' CHECK(language IN('fa','en')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(), last_seen_at TIMESTAMPTZ
);
CREATE TABLE IF NOT EXISTS countries(
 id TEXT PRIMARY KEY, name_en TEXT NOT NULL, name_fa TEXT NOT NULL, flag TEXT NOT NULL DEFAULT '🏳️',
 claimable BOOLEAN NOT NULL DEFAULT true, owner_player_id BIGINT UNIQUE REFERENCES players(id) ON DELETE SET NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS countries_owner_idx ON countries(owner_player_id);
CREATE TABLE IF NOT EXISTS provinces(
 id BIGSERIAL PRIMARY KEY, country_id TEXT NOT NULL REFERENCES countries(id) ON DELETE CASCADE,
 name_en TEXT NOT NULL, name_fa TEXT NOT NULL, claimable BOOLEAN NOT NULL DEFAULT true,
 controller_player_id BIGINT REFERENCES players(id), UNIQUE(country_id,name_en)
);
CREATE TABLE IF NOT EXISTS resources(id TEXT PRIMARY KEY,name_en TEXT NOT NULL,name_fa TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS player_resources(
 player_id BIGINT REFERENCES players(id) ON DELETE CASCADE, resource_id TEXT REFERENCES resources(id),
 amount NUMERIC(20,2) NOT NULL DEFAULT 0 CHECK(amount>=0), PRIMARY KEY(player_id,resource_id)
);
CREATE TABLE IF NOT EXISTS economy_transactions(
 id BIGSERIAL PRIMARY KEY, player_id BIGINT REFERENCES players(id), resource_id TEXT REFERENCES resources(id),
 amount NUMERIC(20,2) NOT NULL, reason TEXT NOT NULL, idempotency_key TEXT UNIQUE, created_at TIMESTAMPTZ DEFAULT now()
);
CREATE TABLE IF NOT EXISTS wars(
 id BIGSERIAL PRIMARY KEY, attacker_player_id BIGINT REFERENCES players(id), defender_player_id BIGINT REFERENCES players(id),
 status TEXT NOT NULL DEFAULT 'scheduled', starts_at TIMESTAMPTZ NOT NULL, ends_at TIMESTAMPTZ,
 CHECK(attacker_player_id<>defender_player_id)
);
CREATE TABLE IF NOT EXISTS war_orders(
 id BIGSERIAL PRIMARY KEY, war_id BIGINT REFERENCES wars(id) ON DELETE CASCADE,
 player_id BIGINT REFERENCES players(id), order_payload JSONB NOT NULL, submitted_at TIMESTAMPTZ DEFAULT now(),
 UNIQUE(war_id,player_id)
);
CREATE TABLE IF NOT EXISTS alliances(id BIGSERIAL PRIMARY KEY,name TEXT UNIQUE NOT NULL,founder_player_id BIGINT REFERENCES players(id));
CREATE TABLE IF NOT EXISTS alliance_members(alliance_id BIGINT REFERENCES alliances(id) ON DELETE CASCADE,player_id BIGINT UNIQUE REFERENCES players(id) ON DELETE CASCADE,role TEXT DEFAULT 'member',PRIMARY KEY(alliance_id,player_id));
CREATE TABLE IF NOT EXISTS diplomatic_relations(id BIGSERIAL PRIMARY KEY,player_a_id BIGINT REFERENCES players(id),player_b_id BIGINT REFERENCES players(id),relation TEXT DEFAULT 'neutral',updated_at TIMESTAMPTZ DEFAULT now(),CHECK(player_a_id<player_b_id),UNIQUE(player_a_id,player_b_id));
CREATE TABLE IF NOT EXISTS notifications(id BIGSERIAL PRIMARY KEY,player_id BIGINT REFERENCES players(id) ON DELETE CASCADE,kind TEXT NOT NULL,payload JSONB DEFAULT '{}',read_at TIMESTAMPTZ,created_at TIMESTAMPTZ DEFAULT now());
CREATE INDEX IF NOT EXISTS notifications_player_idx ON notifications(player_id,created_at DESC);
CREATE TABLE IF NOT EXISTS world_events(id BIGSERIAL PRIMARY KEY,kind TEXT NOT NULL,payload JSONB DEFAULT '{}',scheduled_at TIMESTAMPTZ NOT NULL,processed_at TIMESTAMPTZ);
CREATE TABLE IF NOT EXISTS player_statistics(player_id BIGINT PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE,total_income NUMERIC(20,2) DEFAULT 0,countries_claimed INTEGER DEFAULT 0,wars_won INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS achievements(id TEXT PRIMARY KEY,name_en TEXT NOT NULL,name_fa TEXT NOT NULL,description_en TEXT NOT NULL,description_fa TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS player_achievements(player_id BIGINT REFERENCES players(id) ON DELETE CASCADE,achievement_id TEXT REFERENCES achievements(id),earned_at TIMESTAMPTZ DEFAULT now(),PRIMARY KEY(player_id,achievement_id));
CREATE TABLE IF NOT EXISTS game_settings(key TEXT PRIMARY KEY,value JSONB NOT NULL,updated_at TIMESTAMPTZ DEFAULT now());
INSERT INTO resources VALUES('gold','Treasury','خزانه'),('oil','Oil','نفت'),('food','Food','غذا'),('steel','Steel','فولاد') ON CONFLICT DO NOTHING;
INSERT INTO game_settings(key,value) VALUES('victory_province_percent','30'::jsonb),('world_time_scale','1'::jsonb) ON CONFLICT DO NOTHING;