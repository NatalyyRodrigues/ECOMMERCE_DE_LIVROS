const PERMISSOES_ADMINISTRADOR = [
    "FORNECEDOR_CONSULTAR",
    "FORNECEDOR_INCLUIR",
    "FORNECEDOR_ALTERAR",
    "FORNECEDOR_INATIVAR",
    "FORNECEDOR_ATIVAR"
];

export function possuiPermissao(permissao) {
    return PERMISSOES_ADMINISTRADOR.includes(permissao);
}

export function exigirPermissao(permissao, res) {
    if (possuiPermissao(permissao)) {
        return true;
    }
    res.status(403).json({ mensagem: `Sem permissão ${permissao}.` });
    return false;
}
