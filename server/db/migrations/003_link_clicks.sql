-- Clics por enlace y por día (para la pantalla de Estadísticas). Solo cuenta desde que se crea la tabla.
CREATE TABLE IF NOT EXISTS link_clicks (
  link_id INT NOT NULL,
  day DATE NOT NULL,
  clicks INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (link_id, day),
  KEY idx_link_clicks_day (day),
  CONSTRAINT fk_link_clicks_link FOREIGN KEY (link_id) REFERENCES links (id) ON DELETE CASCADE
);
