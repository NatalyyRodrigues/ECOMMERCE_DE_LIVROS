import { ISearchStrategy } from "../ISearchStrategy.js";

function texto(valor) {
    return (valor ?? "").toString().trim();
}

export class CodigoSearchStrategy extends ISearchStrategy {
    aplicar(consulta, filtros) {
        const valor = texto(filtros.codigo);
        if (!valor) return;
        consulta.clauses.push("UPPER(f.COD_FORNECEDOR) LIKE UPPER(:codigo)");
        consulta.binds.codigo = `%${valor}%`;
    }
}

export class RazaoSocialSearchStrategy extends ISearchStrategy {
    aplicar(consulta, filtros) {
        const valor = texto(filtros.razaoSocial);
        if (!valor) return;
        consulta.clauses.push("UPPER(f.RAZAO_SOCIAL) LIKE UPPER(:razao_social)");
        consulta.binds.razao_social = `%${valor}%`;
    }
}

export class NomeFantasiaSearchStrategy extends ISearchStrategy {
    aplicar(consulta, filtros) {
        const valor = texto(filtros.nomeFantasia);
        if (!valor) return;
        consulta.clauses.push("UPPER(f.NOME_FANTASIA) LIKE UPPER(:nome_fantasia)");
        consulta.binds.nome_fantasia = `%${valor}%`;
    }
}

export class CnpjSearchStrategy extends ISearchStrategy {
    aplicar(consulta, filtros) {
        const valor = texto(filtros.cnpj);
        if (!valor) return;
        consulta.clauses.push("f.CNPJ LIKE :cnpj");
        consulta.binds.cnpj = `%${valor}%`;
    }
}

export class CidadeSearchStrategy extends ISearchStrategy {
    aplicar(consulta, filtros) {
        const valor = texto(filtros.cidade);
        if (!valor) return;
        consulta.clauses.push("UPPER(f.CIDADE) LIKE UPPER(:cidade)");
        consulta.binds.cidade = `%${valor}%`;
    }
}

export class EstadoSearchStrategy extends ISearchStrategy {
    aplicar(consulta, filtros) {
        const valor = texto(filtros.estado);
        if (!valor) return;
        consulta.clauses.push("UPPER(e.SIGLA) = UPPER(:estado)");
        consulta.binds.estado = valor;
    }
}

export class StatusSearchStrategy extends ISearchStrategy {
    aplicar(consulta, filtros) {
        const valor = texto(filtros.status).toUpperCase();
        if (!valor || valor === "TODOS") return;
        consulta.clauses.push("UPPER(f.STATUS) = :status");
        consulta.binds.status = valor;
    }
}
