import React from 'react';

const ParsedReceipt = ({ parsedData }) => {
  if (!parsedData) return null;

  const formatCurrency = (value) => {
    if (value === null || value === undefined) return 'N/A';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    try {
      return new Date(date).toLocaleDateString('pt-BR');
    } catch {
      return date;
    }
  };

  return (
    <div style={{
      marginTop: '30px',
      padding: '20px',
      backgroundColor: '#f8f9fa',
      color: '#333',
      borderRadius: '8px',
      border: '2px solid #007bff'
    }}>
      <h2 style={{ color: '#007bff', marginTop: 0 }}>📊 Dados Extraídos do Recibo</h2>

      {/* Informações do Estabelecimento */}
      <div style={{ marginBottom: '20px' }}>
        <h3 style={{ color: '#333', borderBottom: '1px solid #ddd', paddingBottom: '8px' }}>
          🏪 Estabelecimento
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div>
            <strong>Nome:</strong> {parsedData.estabelecimento || 'N/A'}
          </div>
          <div>
            <strong>CNPJ:</strong> {parsedData.cnpj || 'N/A'}
          </div>
          <div>
            <strong>Endereço:</strong> {parsedData.endereco || 'N/A'}
          </div>
          <div>
            <strong>Telefone:</strong> {parsedData.telefone || 'N/A'}
          </div>
        </div>
      </div>

      {/* Informações do Documento */}
      <div style={{ marginBottom: '20px' }}>
        <h3 style={{ color: '#333', borderBottom: '1px solid #ddd', paddingBottom: '8px' }}>
          📄 Documento
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div>
            <strong>Tipo:</strong> {parsedData.tipo_documento || 'N/A'}
          </div>
          <div>
            <strong>Número:</strong> {parsedData.numero_documento || 'N/A'}
          </div>
          <div>
            <strong>Data:</strong> {formatDate(parsedData.data)}
          </div>
          <div>
            <strong>Hora:</strong> {parsedData.hora || 'N/A'}
          </div>
        </div>
      </div>

      {/* Valores */}
      <div style={{ marginBottom: '20px' }}>
        <h3 style={{ color: '#333', borderBottom: '1px solid #ddd', paddingBottom: '8px' }}>
          💰 Valores
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div>
            <strong>Subtotal:</strong> {formatCurrency(parsedData.subtotal)}
          </div>
          <div>
            <strong>Desconto:</strong> {formatCurrency(parsedData.desconto)}
          </div>
          <div>
            <strong>Taxa de Serviço:</strong> {formatCurrency(parsedData.taxa_servico)}
          </div>
          <div style={{
            backgroundColor: '#007bff',
            color: 'white',
            padding: '10px',
            borderRadius: '4px',
            fontWeight: 'bold',
            fontSize: '1.2em'
          }}>
            <strong>TOTAL:</strong> {formatCurrency(parsedData.total)}
          </div>
        </div>
      </div>

      {/* Pagamento e Categoria */}
      <div style={{ marginBottom: '20px' }}>
        <h3 style={{ color: '#333', borderBottom: '1px solid #ddd', paddingBottom: '8px' }}>
          🏷️ Classificação
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div>
            <strong>Forma de Pagamento:</strong> {parsedData.forma_pagamento || 'N/A'}
          </div>
          <div>
            <strong>Categoria:</strong>
            <span style={{
              marginLeft: '8px',
              padding: '4px 12px',
              backgroundColor: '#28a745',
              color: 'white',
              borderRadius: '12px',
              fontSize: '0.9em'
            }}>
              {parsedData.categoria_sugerida || 'Outros'}
            </span>
          </div>
        </div>
      </div>

      {/* Itens */}
      {parsedData.itens && parsedData.itens.length > 0 && (
        <div style={{ marginBottom: '20px' }}>
          <h3 style={{ color: '#333', borderBottom: '1px solid #ddd', paddingBottom: '8px' }}>
            🛒 Itens
          </h3>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            backgroundColor: 'white',
            marginTop: '10px'
          }}>
            <thead>
              <tr style={{ backgroundColor: '#007bff', color: 'white' }}>
                <th style={{ padding: '10px', textAlign: 'left' }}>Produto</th>
                <th style={{ padding: '10px', textAlign: 'center' }}>Qtd</th>
                <th style={{ padding: '10px', textAlign: 'center' }}>Unidade</th>
                <th style={{ padding: '10px', textAlign: 'right' }}>Valor Unit.</th>
                <th style={{ padding: '10px', textAlign: 'right' }}>Valor Total</th>
              </tr>
            </thead>
            <tbody>
              {parsedData.itens.map((item, index) => (
                <tr key={index} style={{
                  borderBottom: '1px solid #ddd',
                  backgroundColor: index % 2 === 0 ? '#f8f9fa' : 'white'
                }}>
                  <td style={{ padding: '10px' }}>{item.produto}</td>
                  <td style={{ padding: '10px', textAlign: 'center' }}>{item.quantidade}</td>
                  <td style={{ padding: '10px', textAlign: 'center' }}>{item.unidade || '-'}</td>
                  <td style={{ padding: '10px', textAlign: 'right' }}>
                    {formatCurrency(item.valor_unitario)}
                  </td>
                  <td style={{ padding: '10px', textAlign: 'right', fontWeight: 'bold' }}>
                    {formatCurrency(item.valor_total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Observações */}
      {parsedData.observacoes && (
        <div>
          <h3 style={{ color: '#333', borderBottom: '1px solid #ddd', paddingBottom: '8px' }}>
            📝 Observações
          </h3>
          <p style={{
            backgroundColor: 'white',
            padding: '10px',
            borderRadius: '4px',
            margin: 0,
            whiteSpace: 'pre-wrap'
          }}>
            {parsedData.observacoes}
          </p>
        </div>
      )}

      {/* Botão para copiar JSON */}
      <div style={{ marginTop: '20px', textAlign: 'center' }}>
        <button
          onClick={() => {
            navigator.clipboard.writeText(JSON.stringify(parsedData, null, 2));
            alert('JSON copiado para a área de transferência!');
          }}
          style={{
            padding: '10px 20px',
            backgroundColor: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '1em',
            fontWeight: 'bold'
          }}
        >
          📋 Copiar JSON
        </button>
      </div>
    </div>
  );
};

export default ParsedReceipt;
