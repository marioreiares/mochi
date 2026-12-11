-- Rediseño: colecciones con vista, links con imagen/colección, apariencia y redes del usuario.
-- Haz backup antes de aplicarla en producción.
ALTER TABLE separators
  ADD COLUMN layout ENUM('list','grid','carousel','showcase') NOT NULL DEFAULT 'list';

ALTER TABLE links
  ADD COLUMN image VARCHAR(255) NULL,
  ADD COLUMN separator_id INT NULL,
  ADD KEY separator_id (separator_id),
  ADD CONSTRAINT links_separator_fk FOREIGN KEY (separator_id) REFERENCES separators (id) ON DELETE CASCADE;

ALTER TABLE users
  ADD COLUMN socials JSON NULL,
  ADD COLUMN appearance JSON NULL;
