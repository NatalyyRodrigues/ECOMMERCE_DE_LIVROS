/**
 * Estratégia de um parâmetro da consulta RF0085 (P1.1).
 * Cada classe acrescenta, ou não, um trecho de SQL e seus binds.
 */
export class ISearchStrategy {
    aplicar(_consulta, _filtros) {
        throw new Error("aplicar() não implementado");
    }
}
