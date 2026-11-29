import { Fornecedor } from "../models/Fornecedor.js";
import { Telefone } from "../models/Telefone.js";
import { EnderecoFornecedor } from "../models/EnderecoFornecedor.js";
import { withTransaction } from "../config/database.js";
import { SearchContext } from "../strategy/SearchContext.js";
import {
    CodigoSearchStrategy,
    RazaoSocialSearchStrategy,
    NomeFantasiaSearchStrategy,
    CnpjSearchStrategy,
    CidadeSearchStrategy,
    EstadoSearchStrategy,
    StatusSearchStrategy
} from "../strategy/strategies/FornecedorSearchStrategies.js";
import { RegraNegocioContext } from "../strategy/regras/RegraNegocioContext.js";
import {
    RegraDadosObrigatorios,
    RegraCnpjUnico,
    RegraMotivoStatus
} from "../strategy/regras/RegrasFornecedor.js";

const USUARIO_PADRAO = "Administrador do Sistema";

export class FornecedorFacade {
    constructor(repository, dominioDAO, logDAO, historicoDAO) {
        this.repository = repository;
        this.dominioDAO = dominioDAO;
        this.logDAO = logDAO;
        this.historicoDAO = historicoDAO;
        this.searchContext = new SearchContext([
            new CodigoSearchStrategy(),
            new RazaoSocialSearchStrategy(),
            new NomeFantasiaSearchStrategy(),
            new CnpjSearchStrategy(),
            new CidadeSearchStrategy(),
            new EstadoSearchStrategy(),
            new StatusSearchStrategy()
        ]);
        this.regras = new RegraNegocioContext([
            new RegraDadosObrigatorios(),
            new RegraCnpjUnico(),
            new RegraMotivoStatus()
        ]);
    }

    #toDto(fornecedor) {
        return {
            codigo: fornecedor.getCodigo(),
            razaoSocial: fornecedor.getRazaoSocial(),
            nomeFantasia: fornecedor.getNomeFantasia(),
            cnpj: fornecedor.getCnpj(),
            email: fornecedor.getEmail(),
            status: fornecedor.getStatus(),
            tipoTelefone: fornecedor.getTelefone().getTipo(),
            ddd: fornecedor.getTelefone().getDdd(),
            numeroTelefone: fornecedor.getTelefone().getNumero(),
            tipoLogradouro: fornecedor.getEndereco().getTipoLogradouro(),
            logradouro: fornecedor.getEndereco().getLogradouro(),
            numeroEndereco: fornecedor.getEndereco().getNumero(),
            complemento: fornecedor.getEndereco().getComplemento(),
            bairro: fornecedor.getEndereco().getBairro(),
            cep: fornecedor.getEndereco().getCep(),
            cidade: fornecedor.getEndereco().getCidade(),
            estado: fornecedor.getEndereco().getEstado(),
            pais: fornecedor.getEndereco().getPais()
        };
    }

    async #resolverIds(dados) {
        const tipoTel = await this.dominioDAO.findTipoTelefoneByDescricao(dados.tipoTelefone);
        const tipoLog = await this.dominioDAO.findTipoLogradouroByDescricao(dados.tipoLogradouro);
        const pais = await this.dominioDAO.findPaisByNome(dados.pais || "Brasil");
        const estado = await this.dominioDAO.findEstadoBySigla(dados.estado);

        if (!tipoTel || !tipoLog || !pais || !estado) {
            throw new Error("Domínio inválido: verifique tipo de telefone, logradouro, estado ou país.");
        }

        return {
            id_tipo_telefone: tipoTel.id_tipo_telefone,
            id_tipo_logradouro: tipoLog.id_tipo_logradouro,
            id_pais: pais.id_pais,
            id_estado: estado.id_estado
        };
    }

    #criarEntidade(dados, status = "ATIVO") {
        const telefone = new Telefone(dados.tipoTelefone, dados.ddd, dados.numeroTelefone);
        const endereco = new EnderecoFornecedor(
            dados.tipoLogradouro,
            dados.logradouro,
            dados.numeroEndereco,
            dados.complemento || null,
            dados.bairro,
            dados.cep,
            dados.cidade,
            dados.estado,
            dados.pais || "Brasil"
        );

        return new Fornecedor(
            dados.codigo || null,
            dados.razaoSocial,
            dados.nomeFantasia,
            dados.cnpj,
            dados.email,
            status,
            telefone,
            endereco
        );
    }

    async #registrarLog(codigo, tipo, usuario, payload, executar) {
        await this.logDAO.insert({
            cod_fornecedor: codigo,
            tipo_operacao: tipo,
            usuario_responsavel: usuario || USUARIO_PADRAO,
            dados_alterados: JSON.stringify(payload)
        }, executar);
    }

    async buscar(filtros = {}) {
        const consulta = this.searchContext.montar(filtros);
        const lista = await this.repository.consultar(consulta);
        return lista.map((fornecedor) => this.#toDto(fornecedor));
    }

    async obterPorCodigo(codigo) {
        const fornecedor = await this.repository.obterPorCodigo(codigo);
        if (!fornecedor) {
            return null;
        }
        return this.#toDto(fornecedor);
    }

    async cadastrar(dados, usuario = USUARIO_PADRAO) {
        const erro = await this.regras.executar({
            operacao: "INCLUSAO",
            dados,
            repository: this.repository
        });
        if (erro) {
            return erro;
        }

        const entidade = this.#criarEntidade(dados, "ATIVO");
        const ids = await this.#resolverIds(dados);

        const dto = await withTransaction(async (executar) => {
            const salvo = await this.repository.inserir(entidade, ids, executar);
            const gravado = this.#toDto(salvo);
            await this.#registrarLog(gravado.codigo, "INCLUSAO", usuario, gravado, executar);
            return gravado;
        });

        return {
            sucesso: true,
            mensagem: `Fornecedor cadastrado com sucesso. Código: ${dto.codigo}.`,
            fornecedor: dto
        };
    }

    async alterar(codigo, dados, usuario = USUARIO_PADRAO) {
        const atual = await this.repository.obterPorCodigo(codigo);
        if (!atual) {
            return { sucesso: false, mensagem: "Fornecedor não encontrado." };
        }

        const erro = await this.regras.executar({
            operacao: "ALTERACAO",
            dados,
            codigo,
            repository: this.repository
        });
        if (erro) {
            return erro;
        }

        const entidade = this.#criarEntidade({ ...dados, codigo }, atual.getStatus());
        const ids = await this.#resolverIds(dados);

        const dto = await withTransaction(async (executar) => {
            const salvo = await this.repository.atualizar(codigo, entidade, ids, executar);
            const gravado = this.#toDto(salvo);
            await this.#registrarLog(codigo, "ALTERACAO", usuario, gravado, executar);
            return gravado;
        });

        return { sucesso: true, mensagem: "Fornecedor alterado com sucesso.", fornecedor: dto };
    }

    async inativar(codigo, categoriaId, justificativa, usuario = USUARIO_PADRAO) {
        const erro = await this.regras.executar({
            operacao: "INATIVACAO",
            categoriaId,
            justificativa
        });
        if (erro) {
            return erro;
        }

        const fornecedor = await this.repository.obterPorCodigo(codigo);
        if (!fornecedor) {
            return { sucesso: false, mensagem: "Fornecedor não encontrado." };
        }

        if (fornecedor.getStatus() !== "ATIVO") {
            return { sucesso: false, mensagem: "Somente fornecedores ATIVOS podem ser inativados." };
        }

        const dto = await withTransaction(async (executar) => {
            await this.repository.alterarStatus(codigo, "INATIVO", executar);
            await this.historicoDAO.insert({
                status_anterior: "ATIVO",
                status_novo: "INATIVO",
                justificativa: String(justificativa).trim(),
                usuario_responsavel: usuario || USUARIO_PADRAO,
                cod_fornecedor: codigo,
                id_categoria_ativacao: null,
                id_categoria_inativacao: Number(categoriaId)
            }, executar);
            const gravado = this.#toDto(await this.repository.obterPorCodigo(codigo, executar));
            await this.#registrarLog(codigo, "INATIVACAO", usuario, gravado, executar);
            return gravado;
        });

        return { sucesso: true, mensagem: "Fornecedor inativado com sucesso.", fornecedor: dto };
    }

    async ativar(codigo, categoriaId, justificativa, usuario = USUARIO_PADRAO) {
        const erro = await this.regras.executar({
            operacao: "ATIVACAO",
            categoriaId,
            justificativa
        });
        if (erro) {
            return erro;
        }

        const fornecedor = await this.repository.obterPorCodigo(codigo);
        if (!fornecedor) {
            return { sucesso: false, mensagem: "Fornecedor não encontrado." };
        }

        if (fornecedor.getStatus() !== "INATIVO") {
            return { sucesso: false, mensagem: "Somente fornecedores INATIVOS podem ser ativados." };
        }

        const dto = await withTransaction(async (executar) => {
            await this.repository.alterarStatus(codigo, "ATIVO", executar);
            await this.historicoDAO.insert({
                status_anterior: "INATIVO",
                status_novo: "ATIVO",
                justificativa: String(justificativa).trim(),
                usuario_responsavel: usuario || USUARIO_PADRAO,
                cod_fornecedor: codigo,
                id_categoria_ativacao: Number(categoriaId),
                id_categoria_inativacao: null
            }, executar);
            const gravado = this.#toDto(await this.repository.obterPorCodigo(codigo, executar));
            await this.#registrarLog(codigo, "ATIVACAO", usuario, gravado, executar);
            return gravado;
        });

        return { sucesso: true, mensagem: "Fornecedor ativado com sucesso.", fornecedor: dto };
    }

    async listarLog(codigo) {
        return this.logDAO.listarPorFornecedor(codigo);
    }

    async listarDominios() {
        return {
            estados: await this.dominioDAO.listEstados(),
            paises: await this.dominioDAO.listPaises(),
            tiposTelefone: await this.dominioDAO.listTiposTelefone(),
            tiposLogradouro: await this.dominioDAO.listTiposLogradouro(),
            categoriasInativacao: await this.dominioDAO.listCategoriasInativacao(),
            categoriasAtivacao: await this.dominioDAO.listCategoriasAtivacao()
        };
    }

    obterUsuarioAutenticado() {
        return { nome: USUARIO_PADRAO, perfil: "Administrador" };
    }
}