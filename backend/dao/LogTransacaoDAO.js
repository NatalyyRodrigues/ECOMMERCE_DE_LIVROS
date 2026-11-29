import { nextId, executeDml, executeQuery } from "../config/database.js";

export class LogTransacaoDAO {
    async insert({ cod_fornecedor, tipo_operacao, usuario_responsavel, dados_alterados }, executar = null) {
        const id_log = await nextId("FORNECEDOR_LOG_TRANSACAO", "ID_LOG", executar);
        const sql = `INSERT INTO FORNECEDOR_LOG_TRANSACAO (
                ID_LOG, TIPO_OPERACAO, USUARIO_RESPONSAVEL, DATA_HORA_OPERACAO, DADOS_ALTERADOS, COD_FORNECEDOR
            ) VALUES (
                :id_log, :tipo_operacao, :usuario_responsavel, SYSTIMESTAMP, :dados_alterados, :cod_fornecedor
            )`;
        const binds = {
            id_log,
            tipo_operacao,
            usuario_responsavel,
            dados_alterados,
            cod_fornecedor
        };

        if (executar) {
            return executar(sql, binds);
        }
        return executeDml(sql, binds);
    }

    async listarPorFornecedor(codigo) {
        return executeQuery(
            `SELECT ID_LOG AS id_log,
                    TIPO_OPERACAO AS tipo_operacao,
                    USUARIO_RESPONSAVEL AS usuario_responsavel,
                    TO_CHAR(DATA_HORA_OPERACAO, 'DD/MM/YYYY HH24:MI:SS') AS data_hora,
                    DADOS_ALTERADOS AS dados_alterados
               FROM FORNECEDOR_LOG_TRANSACAO
              WHERE COD_FORNECEDOR = :codigo
              ORDER BY ID_LOG DESC`,
            { codigo }
        );
    }
}
