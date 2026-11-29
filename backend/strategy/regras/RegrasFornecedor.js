import { IRegraNegocio } from "./IRegraNegocio.js";

const CAMPOS_OBRIGATORIOS = [
    ["razaoSocial", "Razão Social"],
    ["nomeFantasia", "Nome Fantasia"],
    ["cnpj", "CNPJ"],
    ["email", "E-mail"],
    ["tipoTelefone", "Tipo de Telefone"],
    ["ddd", "DDD"],
    ["numeroTelefone", "Número do Telefone"],
    ["tipoLogradouro", "Tipo de Logradouro"],
    ["logradouro", "Logradouro"],
    ["numeroEndereco", "Número"],
    ["bairro", "Bairro"],
    ["cep", "CEP"],
    ["cidade", "Cidade"],
    ["estado", "Estado"],
    ["pais", "País"]
];

/** RN0081 e RN0082 — dados do fornecedor, telefone e endereço. Complemento é opcional. */
export class RegraDadosObrigatorios extends IRegraNegocio {
    async validar(contexto) {
        if (contexto.operacao !== "INCLUSAO" && contexto.operacao !== "ALTERACAO") {
            return null;
        }

        const dados = contexto.dados || {};
        const pendentes = CAMPOS_OBRIGATORIOS
            .filter(([campo]) => !String(dados[campo] ?? "").trim())
            .map(([, rotulo]) => rotulo);

        if (!pendentes.length) {
            return null;
        }

        return {
            sucesso: false,
            codigoErro: "E1",
            campos: pendentes,
            mensagem: `Preencha os campos obrigatórios: ${pendentes.join(", ")}.`
        };
    }
}

/** RN0083 — o CNPJ não pode repetir, esteja o outro fornecedor ativo ou inativo. */
export class RegraCnpjUnico extends IRegraNegocio {
    async validar(contexto) {
        if (contexto.operacao !== "INCLUSAO" && contexto.operacao !== "ALTERACAO") {
            return null;
        }

        const outro = await contexto.repository.buscarPorCnpj(contexto.dados.cnpj);
        if (!outro) {
            return null;
        }
        if (contexto.operacao === "ALTERACAO" && outro.getCodigo() === contexto.codigo) {
            return null;
        }

        return {
            sucesso: false,
            codigoErro: "E2",
            mensagem: `CNPJ já cadastrado para o fornecedor ${outro.getCodigo()}.`
        };
    }
}

/** RN0084 e RN0085 — categoria e justificativa na troca de status. */
export class RegraMotivoStatus extends IRegraNegocio {
    async validar(contexto) {
        if (contexto.operacao !== "INATIVACAO" && contexto.operacao !== "ATIVACAO") {
            return null;
        }

        const categoria = contexto.categoriaId;
        const justificativa = String(contexto.justificativa || "").trim();
        if (categoria && justificativa) {
            return null;
        }

        const faltando = !categoria ? "categoria" : "justificativa";
        return {
            sucesso: false,
            codigoErro: "E4",
            mensagem: `Informe a ${faltando} da operação.`
        };
    }
}

