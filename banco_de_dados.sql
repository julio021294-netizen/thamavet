-- =====================================================================
-- ThamaVet — Banco de Dados (Módulo 3 — PI-II)
-- Modelagem relacional do sistema de agendamento e prontuário veterinário
-- SGBD alvo: MySQL 8 (InnoDB)
-- =====================================================================

CREATE DATABASE IF NOT EXISTS thamavet
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE thamavet;

-- ---------------------------------------------------------------------
-- 1. ESQUEMA (DDL) — entidades, relacionamentos e restrições
-- ---------------------------------------------------------------------

-- Tutor (responsável pelo animal)
CREATE TABLE tutor (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  nome      VARCHAR(120) NOT NULL,
  telefone  VARCHAR(20)  NOT NULL,
  email     VARCHAR(120),
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Veterinário(a)
CREATE TABLE veterinario (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nome          VARCHAR(120) NOT NULL,
  crmv          VARCHAR(20)  NOT NULL UNIQUE,
  especialidade VARCHAR(80)
) ENGINE=InnoDB;

-- Animal (paciente) — pertence a um tutor (1:N)
CREATE TABLE animal (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  nome       VARCHAR(80) NOT NULL,
  especie    ENUM('Cão','Gato','Ave','Roedor','Outro') NOT NULL DEFAULT 'Cão',
  raca       VARCHAR(60),
  sexo       ENUM('Macho','Fêmea') NOT NULL DEFAULT 'Macho',
  nascimento DATE,
  peso       DECIMAL(6,2) CHECK (peso >= 0),
  tutor_id   INT NOT NULL,
  CONSTRAINT fk_animal_tutor FOREIGN KEY (tutor_id)
    REFERENCES tutor(id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- Consulta (atendimento) — relaciona um animal e um veterinário
CREATE TABLE consulta (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  animal_id      INT NOT NULL,
  veterinario_id INT NOT NULL,
  data           DATE NOT NULL,
  hora           TIME NOT NULL,
  motivo         VARCHAR(160) NOT NULL,
  status         ENUM('Agendada','Realizada','Cancelada') NOT NULL DEFAULT 'Agendada',
  diagnostico    VARCHAR(200),
  observacoes    TEXT,
  CONSTRAINT fk_consulta_animal FOREIGN KEY (animal_id)
    REFERENCES animal(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_consulta_vet FOREIGN KEY (veterinario_id)
    REFERENCES veterinario(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  -- Restrição que impede dois atendimentos do mesmo veterinário no mesmo horário
  CONSTRAINT uq_agenda UNIQUE (veterinario_id, data, hora)
) ENGINE=InnoDB;

-- Vacina aplicada a um animal (1:N)
CREATE TABLE vacina (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  animal_id       INT NOT NULL,
  nome            VARCHAR(80) NOT NULL,
  data_aplicacao  DATE NOT NULL,
  lote            VARCHAR(40),
  proxima_dose    DATE,
  CONSTRAINT fk_vacina_animal FOREIGN KEY (animal_id)
    REFERENCES animal(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- Serviço ou produto do catálogo (produto controla estoque)
CREATE TABLE servico (
  id      INT AUTO_INCREMENT PRIMARY KEY,
  nome    VARCHAR(80) NOT NULL,
  tipo    ENUM('Serviço','Produto') NOT NULL DEFAULT 'Serviço',
  preco   DECIMAL(10,2) NOT NULL CHECK (preco >= 0),
  estoque INT CHECK (estoque >= 0)   -- NULL para serviços
) ENGINE=InnoDB;

-- Itens cobrados em uma consulta (N:N entre consulta e servico)
CREATE TABLE consulta_item (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  consulta_id   INT NOT NULL,
  servico_id    INT NOT NULL,
  quantidade    INT NOT NULL DEFAULT 1 CHECK (quantidade > 0),
  preco_unitario DECIMAL(10,2) NOT NULL CHECK (preco_unitario >= 0),
  CONSTRAINT fk_item_consulta FOREIGN KEY (consulta_id)
    REFERENCES consulta(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_item_servico FOREIGN KEY (servico_id)
    REFERENCES servico(id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- Lançamento financeiro (entrada/saída); entrada pode vir de uma consulta
CREATE TABLE lancamento (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  tipo        ENUM('entrada','saida') NOT NULL,
  descricao   VARCHAR(160) NOT NULL,
  valor       DECIMAL(10,2) NOT NULL CHECK (valor >= 0),
  data        DATE NOT NULL,
  categoria   VARCHAR(60),
  consulta_id INT,
  CONSTRAINT fk_lanc_consulta FOREIGN KEY (consulta_id)
    REFERENCES consulta(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 2. INSERÇÃO DE DADOS (DML — INSERT)
-- ---------------------------------------------------------------------
INSERT INTO tutor (nome, telefone, email) VALUES
  ('Mariana Lopes',  '67999123344', 'mariana.lopes@email.com'),
  ('Rafael Antunes', '67998762211', NULL),
  ('Carla Menezes',  '67999887766', 'carla.m@email.com');

INSERT INTO veterinario (nome, crmv, especialidade) VALUES
  ('Dra. Patrícia Sá',   'CRMV-MS 1234', 'Clínica geral'),
  ('Dr. André Coutinho', 'CRMV-MS 2087', 'Ortopedia'),
  ('Dra. Helena Vidal',  'CRMV-MS 3391', 'Endocrinologia');

INSERT INTO animal (nome, especie, raca, sexo, nascimento, peso, tutor_id) VALUES
  ('Thor', 'Cão',  'Labrador',  'Macho', '2022-06-01', 30.20, 1),
  ('Mel',  'Gato', 'SRD',       'Fêmea', '2024-06-10',  4.10, 1),
  ('Bidu', 'Cão',  'Poodle',    'Macho', '2019-06-01',  9.40, 2),
  ('Kiwi', 'Ave',  'Calopsita', 'Fêmea', '2025-06-01',  0.09, 3);

INSERT INTO servico (nome, tipo, preco, estoque) VALUES
  ('Consulta clínica',     'Serviço', 80.00, NULL),
  ('Banho & tosa',         'Serviço', 60.00, NULL),
  ('Exame de sangue',      'Serviço', 90.00, NULL),
  ('Vacina V10',           'Produto', 95.00, 12),
  ('Vermífugo (comp.)',    'Produto', 35.00, 20),
  ('Antipulgas (pipeta)',  'Produto', 65.00, 3);

INSERT INTO vacina (animal_id, nome, data_aplicacao, lote, proxima_dose) VALUES
  (1, 'V10 (Déctupla)',    '2025-07-13', 'LB2231', '2026-07-03'),
  (1, 'Antirrábica',       '2025-07-13', 'AR0098', '2026-07-03'),
  (3, 'V10 (Déctupla)',    '2025-05-13', 'LB2190', '2026-05-14'),
  (2, 'Quádrupla felina',  '2026-04-13', 'QF1145', '2026-10-13');

INSERT INTO consulta (animal_id, veterinario_id, data, hora, motivo, status, diagnostico) VALUES
  (1, 1, '2025-12-13', '09:00', 'Check-up',                  'Realizada', 'Sobrepeso leve'),
  (1, 1, '2026-03-13', '09:30', 'Retorno — controle de peso','Realizada', 'Evolução positiva'),
  (1, 1, '2026-06-13', '08:30', 'Vacinação anual',           'Realizada', 'Animal saudável'),
  (3, 2, '2026-06-13', '10:00', 'Claudicação pata traseira', 'Agendada',  NULL),
  (2, 3, '2026-06-13', '14:30', 'Retorno — controle de peso','Agendada',  NULL);

-- Itens cobrados na consulta 3 (vacinação do Thor)
INSERT INTO consulta_item (consulta_id, servico_id, quantidade, preco_unitario) VALUES
  (3, 1, 1, 80.00),   -- Consulta clínica
  (3, 4, 1, 95.00);   -- Vacina V10

INSERT INTO lancamento (tipo, descricao, valor, data, categoria, consulta_id) VALUES
  ('entrada', 'Atendimento — Thor (vacinação)', 175.00, '2026-06-13', 'Atendimento', 3),
  ('entrada', 'Consulta — Bidu',                  80.00, '2026-06-11', 'Atendimento', NULL),
  ('saida',   'Compra de insumos (vacinas)',     420.00, '2026-06-08', 'Estoque',     NULL),
  ('saida',   'Conta de energia',                280.00, '2026-06-06', 'Despesa fixa',NULL);

-- ---------------------------------------------------------------------
-- 3. ATUALIZAÇÃO E REMOÇÃO (DML — UPDATE / DELETE)
-- ---------------------------------------------------------------------
-- Concluir uma consulta agendada e registrar o diagnóstico
UPDATE consulta
   SET status = 'Realizada', diagnostico = 'Entorse leve; repouso'
 WHERE id = 4;

-- Dar baixa no estoque do produto vendido (Vacina V10)
UPDATE servico
   SET estoque = estoque - 1
 WHERE nome = 'Vacina V10' AND tipo = 'Produto';

-- Remover um lançamento financeiro cancelado
DELETE FROM lancamento
 WHERE descricao = 'Conta de energia';

-- ---------------------------------------------------------------------
-- 4. CONSULTAS (DML — SELECT) — refletem as telas do ThamaVet
-- ---------------------------------------------------------------------
-- 4.1 Agenda de um dia (animal, tutor e veterinário)
SELECT c.hora, a.nome AS animal, t.nome AS tutor, v.nome AS veterinario, c.motivo, c.status
  FROM consulta c
  JOIN animal a       ON a.id = c.animal_id
  JOIN tutor  t       ON t.id = a.tutor_id
  JOIN veterinario v  ON v.id = c.veterinario_id
 WHERE c.data = '2026-06-13'
 ORDER BY c.hora;

-- 4.2 Histórico clínico de um animal
SELECT c.data, c.motivo, c.diagnostico, c.status
  FROM consulta c
 WHERE c.animal_id = 1
 ORDER BY c.data DESC;

-- 4.3 Faturamento do mês (receitas, despesas e saldo)
SELECT
  SUM(CASE WHEN tipo = 'entrada' THEN valor ELSE 0 END) AS receita,
  SUM(CASE WHEN tipo = 'saida'   THEN valor ELSE 0 END) AS despesa,
  SUM(CASE WHEN tipo = 'entrada' THEN valor ELSE -valor END) AS saldo
  FROM lancamento
 WHERE data BETWEEN '2026-06-01' AND '2026-06-30';

-- 4.4 Vacinas a vencer nos próximos 30 dias
SELECT a.nome AS animal, vc.nome AS vacina, vc.proxima_dose
  FROM vacina vc
  JOIN animal a ON a.id = vc.animal_id
 WHERE vc.proxima_dose <= DATE_ADD(CURDATE(), INTERVAL 30 DAY)
 ORDER BY vc.proxima_dose;

-- 4.5 Produtos com estoque baixo (<= 5 unidades)
SELECT nome, estoque
  FROM servico
 WHERE tipo = 'Produto' AND estoque <= 5
 ORDER BY estoque;

-- 4.6 Total cobrado por consulta (itens agregados)
SELECT c.id, a.nome AS animal,
       SUM(ci.quantidade * ci.preco_unitario) AS total
  FROM consulta c
  JOIN animal a        ON a.id = c.animal_id
  JOIN consulta_item ci ON ci.consulta_id = c.id
 GROUP BY c.id, a.nome;
