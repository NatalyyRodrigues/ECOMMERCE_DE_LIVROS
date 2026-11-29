/**
 * Junta as estratégias de filtro. Parâmetro vazio não entra na cláusula,
 * então a mesma lista atende busca isolada e busca combinada.
 */
export class SearchContext {
    constructor(strategies) {
        this.strategies = strategies;
    }

    montar(filtros = {}) {
        const consulta = { clauses: [], binds: {} };
        for (const strategy of this.strategies) {
            strategy.aplicar(consulta, filtros);
        }
        return consulta;
    }
}
