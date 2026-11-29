/**
 * Contrato do Strategy de regra de negócio.
 * Uma regra devolve null quando passa, ou um objeto de erro quando falha.
 * A regra hipotética de dígitos verificadores do CNPJ NÃO está implementada.
 */
export class IRegraNegocio {
    async validar(_contexto) {
        throw new Error("validar() não implementado");
    }
}
