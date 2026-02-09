-- Schema do Banco de Dados Z-API Webhook System
-- SQLite Local - Estrutura Completa CRM
-- Data: 08/02/2026

-- Tabela de Contatos
CREATE TABLE IF NOT EXISTS contacts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone TEXT UNIQUE NOT NULL,
    name TEXT,
    profile_pic_url TEXT,
    is_admin BOOLEAN DEFAULT 0,
    is_blocked BOOLEAN DEFAULT 0,
    tags TEXT, -- JSON array de tags
    metadata TEXT, -- JSON com dados extras
    first_contact_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_contact_at DATETIME,
    message_count INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Mensagens
CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    zaap_id TEXT UNIQUE, -- ID da Z-API
    whatsapp_id TEXT, -- ID do WhatsApp
    contact_id INTEGER,
    phone TEXT NOT NULL,
    message_type TEXT NOT NULL, -- text, image, audio, video, document, sticker, location, contact
    content TEXT, -- Conteúdo da mensagem (texto ou URL do arquivo)
    caption TEXT, -- Legenda para mídia
    direction TEXT NOT NULL, -- incoming, outgoing
    status TEXT DEFAULT 'pending', -- pending, sent, delivered, read, failed
    is_from_me BOOLEAN DEFAULT 0,
    timestamp DATETIME NOT NULL,
    read_at DATETIME,
    delivered_at DATETIME,
    sentiment TEXT, -- positive, neutral, negative (IA analysis)
    sentiment_score REAL, -- 0.0 a 1.0
    metadata TEXT, -- JSON com dados extras
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (contact_id) REFERENCES contacts(id) ON DELETE CASCADE
);

-- Tabela de Conversas (Threads)
CREATE TABLE IF NOT EXISTS conversations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    contact_id INTEGER NOT NULL,
    title TEXT,
    status TEXT DEFAULT 'active', -- active, archived, closed
    last_message_id INTEGER,
    last_message_at DATETIME,
    message_count INTEGER DEFAULT 0,
    unread_count INTEGER DEFAULT 0,
    tags TEXT, -- JSON array
    assigned_to TEXT, -- Nome do agente/bot responsável
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (contact_id) REFERENCES contacts(id) ON DELETE CASCADE,
    FOREIGN KEY (last_message_id) REFERENCES messages(id) ON DELETE SET NULL
);

-- Tabela de Tags/Labels
CREATE TABLE IF NOT EXISTS tags (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    color TEXT DEFAULT '#808080',
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Comandos Admin
CREATE TABLE IF NOT EXISTS admin_commands (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    command TEXT NOT NULL,
    admin_phone TEXT NOT NULL,
    message_id INTEGER,
    executed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    status TEXT DEFAULT 'success', -- success, failed, pending
    result TEXT, -- Resultado da execução
    FOREIGN KEY (message_id) REFERENCES messages(id) ON DELETE SET NULL
);

-- Tabela de Estatísticas
CREATE TABLE IF NOT EXISTS stats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date DATE NOT NULL UNIQUE,
    total_messages INTEGER DEFAULT 0,
    incoming_messages INTEGER DEFAULT 0,
    outgoing_messages INTEGER DEFAULT 0,
    unique_contacts INTEGER DEFAULT 0,
    avg_response_time REAL, -- em segundos
    sentiment_positive INTEGER DEFAULT 0,
    sentiment_neutral INTEGER DEFAULT 0,
    sentiment_negative INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Webhooks Recebidos (Log)
CREATE TABLE IF NOT EXISTS webhook_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_type TEXT NOT NULL,
    payload TEXT NOT NULL, -- JSON completo do webhook
    processed BOOLEAN DEFAULT 0,
    error TEXT,
    received_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    processed_at DATETIME
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_messages_phone ON messages(phone);
CREATE INDEX IF NOT EXISTS idx_messages_timestamp ON messages(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_messages_contact_id ON messages(contact_id);
CREATE INDEX IF NOT EXISTS idx_messages_direction ON messages(direction);
CREATE INDEX IF NOT EXISTS idx_messages_status ON messages(status);
CREATE INDEX IF NOT EXISTS idx_contacts_phone ON contacts(phone);
CREATE INDEX IF NOT EXISTS idx_contacts_is_admin ON contacts(is_admin);
CREATE INDEX IF NOT EXISTS idx_conversations_contact_id ON conversations(contact_id);
CREATE INDEX IF NOT EXISTS idx_conversations_status ON conversations(status);
CREATE INDEX IF NOT EXISTS idx_webhook_logs_processed ON webhook_logs(processed);
CREATE INDEX IF NOT EXISTS idx_stats_date ON stats(date);

-- Inserir contato admin
INSERT OR IGNORE INTO contacts (phone, name, is_admin, tags) 
VALUES ('5567981148519', 'Admin Master', 1, '["admin", "owner"]');

-- Inserir tags padrão
INSERT OR IGNORE INTO tags (name, color, description) VALUES
    ('admin', '#FF0000', 'Administrador do sistema'),
    ('vip', '#FFD700', 'Cliente VIP'),
    ('lead', '#00FF00', 'Lead qualificado'),
    ('cliente', '#0000FF', 'Cliente ativo'),
    ('suporte', '#FFA500', 'Ticket de suporte'),
    ('vendas', '#800080', 'Processo de vendas'),
    ('spam', '#808080', 'Mensagem de spam'),
    ('bot', '#00FFFF', 'Resposta automática');

-- Views úteis
CREATE VIEW IF NOT EXISTS v_recent_messages AS
SELECT 
    m.id,
    m.phone,
    c.name AS contact_name,
    m.message_type,
    m.content,
    m.direction,
    m.status,
    m.timestamp,
    c.is_admin
FROM messages m
LEFT JOIN contacts c ON m.contact_id = c.id
ORDER BY m.timestamp DESC
LIMIT 100;

CREATE VIEW IF NOT EXISTS v_conversation_summary AS
SELECT 
    c.id AS conversation_id,
    c.contact_id,
    co.phone,
    co.name AS contact_name,
    co.is_admin,
    c.status AS conversation_status,
    c.message_count,
    c.unread_count,
    c.last_message_at,
    c.tags
FROM conversations c
JOIN contacts co ON c.contact_id = co.id
WHERE c.status = 'active'
ORDER BY c.last_message_at DESC;

CREATE VIEW IF NOT EXISTS v_daily_stats AS
SELECT 
    date,
    total_messages,
    incoming_messages,
    outgoing_messages,
    unique_contacts,
    ROUND(avg_response_time, 2) AS avg_response_time_sec,
    sentiment_positive,
    sentiment_neutral,
    sentiment_negative
FROM stats
ORDER BY date DESC
LIMIT 30;
