-- Banco já criado: rode este script uma vez no SQL Developer antes da aplicação nova.
-- Pode ser executado de novo. Libera as colunas de categoria, zera a categoria que não
-- pertence à operação e cria a CHECK ck_forn_hist_categoria.

ALTER TABLE fornecedor_historico_status MODIFY (
    id_categoria_ativacao   NULL,
    id_categoria_inativacao NULL
);

UPDATE fornecedor_historico_status
   SET id_categoria_ativacao = NULL
 WHERE status_novo = 'INATIVO'
   AND id_categoria_ativacao IS NOT NULL;

UPDATE fornecedor_historico_status
   SET id_categoria_inativacao = NULL
 WHERE status_novo = 'ATIVO'
   AND id_categoria_inativacao IS NOT NULL;

DECLARE
    v_existe NUMBER;
BEGIN
    SELECT COUNT(*)
      INTO v_existe
      FROM user_constraints
     WHERE constraint_name = 'CK_FORN_HIST_CATEGORIA';

    IF v_existe = 0 THEN
        EXECUTE IMMEDIATE '
            ALTER TABLE fornecedor_historico_status
                ADD CONSTRAINT ck_forn_hist_categoria CHECK (
                    ( status_novo = ''INATIVO''
                      AND id_categoria_inativacao IS NOT NULL
                      AND id_categoria_ativacao IS NULL )
                    OR
                    ( status_novo = ''ATIVO''
                      AND id_categoria_ativacao IS NOT NULL
                      AND id_categoria_inativacao IS NULL )
                )';
    END IF;
END;
/

COMMIT;

SELECT id_historico,
       cod_fornecedor,
       status_anterior,
       status_novo,
       id_categoria_ativacao,
       id_categoria_inativacao
  FROM fornecedor_historico_status
 ORDER BY id_historico;
