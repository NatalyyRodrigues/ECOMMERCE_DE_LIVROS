/**
 * Executa as regras na ordem em que foram registradas e para na primeira falha.
 * Incluir uma regra nova é acrescentar uma classe nesta lista, na fachada.
 */
export class RegraNegocioContext {
    constructor(regras) {
        this.regras = regras;
    }

    async executar(contexto) {
        for (const regra of this.regras) {
            const erro = await regra.validar(contexto);
            if (erro) {
                return erro;
            }
        }
        return null;
    }
}
