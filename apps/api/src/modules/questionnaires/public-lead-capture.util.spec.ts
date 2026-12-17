import {
  extractPublicLeadIdentity,
  hasUsablePublicLeadIdentity,
  mapQuestionnaireOriginToLeadSource,
  resolvePublicLeadDisplayName,
} from './public-lead-capture.util';

describe('public-lead-capture.util', () => {
  it('mapeia origens do questionário para Lead.source', () => {
    expect(mapQuestionnaireOriginToLeadSource('WHATSAPP')).toBe('whatsapp');
    expect(mapQuestionnaireOriginToLeadSource('INSTAGRAM')).toBe('instagram');
    expect(mapQuestionnaireOriginToLeadSource('SITE')).toBe('site');
    expect(mapQuestionnaireOriginToLeadSource('INTERNAL')).toBe('link_direto');
    expect(mapQuestionnaireOriginToLeadSource('PHONE')).toBe('telefone');
    expect(mapQuestionnaireOriginToLeadSource('INDICATION')).toBe('indicacao');
    expect(mapQuestionnaireOriginToLeadSource(null)).toBe('questionario');
  });

  it('extrai identidade pelas chaves da biblioteca e por type/mask', () => {
    const identity = extractPublicLeadIdentity(
      [
        { key: 'full_name', label: 'Nome completo', type: 'TEXT' },
        { key: 'cpf', label: 'CPF', type: 'TEXT', settings: { mask: 'cpf' } },
        { key: 'email', label: 'E-mail', type: 'EMAIL' },
        { key: 'phone', label: 'Telefone', type: 'PHONE' },
      ],
      {
        full_name: 'Maria Silva',
        cpf: '529.982.247-25',
        email: 'maria@example.com',
        phone: '34991924025',
      },
    );

    expect(identity).toEqual({
      name: 'Maria Silva',
      email: 'maria@example.com',
      phone: '34991924025',
      document: '52998224725',
      documentType: 'cpf',
    });
    expect(hasUsablePublicLeadIdentity(identity)).toBe(true);
    expect(resolvePublicLeadDisplayName(identity)).toBe('Maria Silva');
  });

  it('usa label/tipo quando a chave é personalizada', () => {
    const identity = extractPublicLeadIdentity(
      [
        {
          key: 'campo_nome',
          label: 'Nome completo',
          type: 'TEXT',
        },
        {
          key: 'campo_doc',
          label: 'CPF do interessado',
          type: 'TEXT',
          settings: { mask: 'cpf' },
        },
      ],
      {
        campo_nome: 'João Captura',
        campo_doc: '39053344705',
      },
    );

    expect(identity.name).toBe('João Captura');
    expect(identity.document).toBe('39053344705');
    expect(identity.documentType).toBe('cpf');
  });
});
