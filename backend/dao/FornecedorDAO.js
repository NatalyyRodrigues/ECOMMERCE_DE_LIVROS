import { executeQuery, executeOne, executeDml, linhas } from "../config/database.js";

const SELECT_BASE = `
    SELECT f.COD_FORNECEDOR AS cod_fornecedor,
           f.RAZAO_SOCIAL AS razao_social,
           f.NOME_FANTASIA AS nome_fantasia,
           f.CNPJ AS cnpj,
           f.EMAIL AS email,
           f.STATUS AS status,
           f.DDD AS ddd,
           f.NUMERO_TELEFONE AS numero_telefone,
           f.LOGRADOURO AS logradouro,
           f.NUMERO_ENDERECO AS numero_endereco,
           f.COMPLEMENTO AS complemento,
           f.BAIRRO AS bairro,
           f.CEP AS cep,
           f.CIDADE AS cidade,
           e.SIGLA AS estado_sigla,
           tt.DESCRICAO AS tipo_telefone_desc,
           tl.DESCRICAO AS tipo_logradouro_desc,
           p.NOME AS pais_nome
      FROM FORNECEDOR f
      JOIN ESTADO e ON e.ID_ESTADO = f.ID_ESTADO
      JOIN TIPO_TELEFONE tt ON tt.ID_TIPO_TELEFONE = f.ID_TIPO_TELEFONE
      JOIN TIPO_LOGRADOURO tl ON tl.ID_TIPO_LOGRADOURO = f.ID_TIPO_LOGRADOURO
      JOIN PAIS p ON p.ID_PAIS = f.ID_PAIS
`;

export class FornecedorDAO {
    async findAll() {
        return executeQuery(`${SELECT_BASE} ORDER BY f.COD_FORNECEDOR`);
    }

    /**
     * RF0085: a lista de cláusulas já vem do Strategy.
     * Um filtro isolado gera um predicado; filtros juntos são unidos com AND.
     */
    async findByConsulta(consulta, executar = null) {
        const where = consulta.clauses.length ? `WHERE ${consulta.clauses.join(" AND ")}` : "";
        const sql = `${SELECT_BASE} ${where} ORDER BY f.COD_FORNECEDOR`;
        if (executar) {
            return linhas(executar, sql, consulta.binds);
        }
        return executeQuery(sql, consulta.binds);
    }

    async findByCodigo(codigo, executar = null) {
        const sql = `${SELECT_BASE} WHERE f.COD_FORNECEDOR = :codigo`;
        if (executar) {
            const rows = await linhas(executar, sql, { codigo });
            return rows[0] ?? null;
        }
        return executeOne(sql, { codigo });
    }

    async findByCnpj(cnpj, executar = null) {
        const sql = `SELECT COD_FORNECEDOR AS cod_fornecedor FROM FORNECEDOR WHERE CNPJ = :cnpj`;
        if (executar) {
            const rows = await linhas(executar, sql, { cnpj });
            return rows[0] ?? null;
        }
        return executeOne(sql, { cnpj });
    }

    async getNextCodigo(executar = null) {
        const sql = `
            SELECT MAX(TO_NUMBER(REGEXP_SUBSTR(COD_FORNECEDOR, '[0-9]+'))) AS max_num
              FROM FORNECEDOR
             WHERE COD_FORNECEDOR LIKE 'F%'
        `;
        const row = executar ? (await linhas(executar, sql))[0] : await executeOne(sql);
        const next = row?.max_num ? Number(row.max_num) + 1 : 1;
        return `F${String(next).padStart(4, "0")}`;
    }

    async insert(fornecedor, executar = null) {
        const sql = `INSERT INTO FORNECEDOR (
                COD_FORNECEDOR, RAZAO_SOCIAL, NOME_FANTASIA, CNPJ, EMAIL, STATUS,
                DDD, NUMERO_TELEFONE, LOGRADOURO, NUMERO_ENDERECO, COMPLEMENTO, BAIRRO, CEP, CIDADE,
                ID_TIPO_TELEFONE, ID_TIPO_LOGRADOURO, ID_PAIS, ID_ESTADO
            ) VALUES (
                :cod_fornecedor, :razao_social, :nome_fantasia, :cnpj, :email, :status,
                :ddd, :numero_telefone, :logradouro, :numero_endereco, :complemento, :bairro, :cep, :cidade,
                :id_tipo_telefone, :id_tipo_logradouro, :id_pais, :id_estado
            )`;
        if (executar) {
            return executar(sql, fornecedor);
        }
        return executeDml(sql, fornecedor);
    }

    async update(codigo, fornecedor, executar = null) {
        const binds = {
            cod_fornecedor: codigo,
            razao_social: fornecedor.razao_social,
            nome_fantasia: fornecedor.nome_fantasia,
            cnpj: fornecedor.cnpj,
            email: fornecedor.email,
            ddd: fornecedor.ddd,
            numero_telefone: fornecedor.numero_telefone,
            logradouro: fornecedor.logradouro,
            numero_endereco: fornecedor.numero_endereco,
            complemento: fornecedor.complemento,
            bairro: fornecedor.bairro,
            cep: fornecedor.cep,
            cidade: fornecedor.cidade,
            id_tipo_telefone: fornecedor.id_tipo_telefone,
            id_tipo_logradouro: fornecedor.id_tipo_logradouro,
            id_pais: fornecedor.id_pais,
            id_estado: fornecedor.id_estado
        };

        const sql = `UPDATE FORNECEDOR SET
                RAZAO_SOCIAL = :razao_social,
                NOME_FANTASIA = :nome_fantasia,
                CNPJ = :cnpj,
                EMAIL = :email,
                DDD = :ddd,
                NUMERO_TELEFONE = :numero_telefone,
                LOGRADOURO = :logradouro,
                NUMERO_ENDERECO = :numero_endereco,
                COMPLEMENTO = :complemento,
                BAIRRO = :bairro,
                CEP = :cep,
                CIDADE = :cidade,
                ID_TIPO_TELEFONE = :id_tipo_telefone,
                ID_TIPO_LOGRADOURO = :id_tipo_logradouro,
                ID_PAIS = :id_pais,
                ID_ESTADO = :id_estado
             WHERE COD_FORNECEDOR = :cod_fornecedor`;
        if (executar) {
            return executar(sql, binds);
        }
        return executeDml(sql, binds);
    }

    async updateStatus(codigo, status, executar = null) {
        const sql = `UPDATE FORNECEDOR SET STATUS = :status WHERE COD_FORNECEDOR = :codigo`;
        const binds = { status, codigo };
        if (executar) {
            return executar(sql, binds);
        }
        return executeDml(sql, binds);
    }
}