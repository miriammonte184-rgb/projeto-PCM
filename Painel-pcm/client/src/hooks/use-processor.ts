import { useState, useEffect } from 'react';
import type { ProductionRow } from '@shared/schema';

// Column mappings for SD4 based on new structure
export interface SD4Row {
  produto: string;
  arrumar: string;
  concatena: string;
  status: string;
  estoque: string;
  pc: string;
  dataPc: string;
  op: string;
  descricao: string;
  qtdEmpenho: string;
}

// This is a client-side hook since we are processing data locally
export function useProcessor() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [data, setData] = useState<ProductionRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Persistence keys
  const PERSISTENCE_KEYS = {
    PLAN: 'pcm_saved_plan',
    SD4: 'pcm_saved_sd4',
  };

  const [savedPlan, setSavedPlan] = useState('');
  const [savedSD4, setSavedSD4] = useState('');

  // Load saved data on mount
  useEffect(() => {
    // Try local first for speed
    const plan = localStorage.getItem(PERSISTENCE_KEYS.PLAN);
    const sd4 = localStorage.getItem(PERSISTENCE_KEYS.SD4);
    if (plan) setSavedPlan(plan);
    if (sd4) setSavedSD4(sd4);

    // Then sync from server
    fetch('/api/data')
      .then(res => res.json())
      .then(data => {
        if (data.savedPlan) {
          setSavedPlan(data.savedPlan);
          localStorage.setItem(PERSISTENCE_KEYS.PLAN, data.savedPlan);
        }
        if (data.savedSD4) {
          setSavedSD4(data.savedSD4);
          localStorage.setItem(PERSISTENCE_KEYS.SD4, data.savedSD4);
        }
      })
      .catch(err => console.error("Sync error:", err));
  }, []);

  const saveToStorage = (plan: string, sd4: string) => {
    localStorage.setItem(PERSISTENCE_KEYS.PLAN, plan);
    localStorage.setItem(PERSISTENCE_KEYS.SD4, sd4);
    setSavedPlan(plan);
    setSavedSD4(sd4);

    // Sync to server
    fetch('/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ savedPlan: plan, savedSD4: sd4 })
    }).catch(err => console.error("Sync error:", err));
  };

  const getSD4Rows = (rawSD4: string): SD4Row[] => {
    if (!rawSD4.trim()) return [];
    const lines = rawSD4.split('\n');
    if (lines.length < 2) return [];

    const headerRow = lines[0].split('\t').map(h => h.trim().toUpperCase());
    
    // Updated mappings based on provided structure
    const colMap = {
      produto: headerRow.indexOf('PRODUTO'),
      arrumar: headerRow.indexOf('ARRUMAR'),
      concatena: headerRow.indexOf('CONCATENA'),
      status: headerRow.indexOf('STATUS'),
      coluna1: headerRow.indexOf('COLUNA1'),
      estoque: headerRow.indexOf('ESTOQUE'),
      pc: headerRow.indexOf('PC'),
      dataPc: headerRow.indexOf('DATA_PC'),
      op: headerRow.indexOf('OP'),
      descricao: headerRow.indexOf('DESCRICAO'),
      qtdEmpenho: headerRow.indexOf('QTD_EMPENHO'),
    };

    const rows: SD4Row[] = [];
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      const cells = lines[i].split('\t');
      
      const statusIdx = colMap.status !== -1 ? colMap.status : colMap.coluna1;
      
      rows.push({
        produto: cells[colMap.produto]?.trim() || '',
        arrumar: cells[colMap.arrumar]?.trim() || '',
        concatena: cells[colMap.concatena]?.trim() || '',
        status: statusIdx !== -1 ? cells[statusIdx]?.trim() || '' : '',
        estoque: cells[colMap.estoque]?.trim() || '0',
        pc: cells[colMap.pc]?.trim() || '',
        dataPc: cells[colMap.dataPc]?.trim() || '',
        op: cells[colMap.op]?.trim() || '',
        descricao: cells[colMap.descricao]?.trim() || '',
        qtdEmpenho: cells[colMap.qtdEmpenho]?.trim() || '0',
      });
    }
    return rows;
  };

  const processData = (rawPlan: string, rawSD4: string, materialCode: string) => {
    setIsProcessing(true);
    setError(null);
    saveToStorage(rawPlan, rawSD4);

    try {
      const sd4Rows = getSD4Rows(rawSD4);
      if (sd4Rows.length === 0) {
        throw new Error("O conteúdo do SD4 é obrigatório e deve conter cabeçalhos válidos.");
      }

      const opSet = new Set<string>();
      const excludedStatuses = new Set([
        'FINALIZADA', 'EXPEDIÇÃO', 'COMERCIAL', 'LOGÍSTICA', 'QUALIDADE', 'N/D'
      ].map(s => s.toUpperCase()));

      sd4Rows.forEach(row => {
        if (row.arrumar === materialCode && !excludedStatuses.has(row.status.toUpperCase()) && row.concatena) {
          opSet.add(row.concatena);
        }
      });

      if (opSet.size === 0) {
        throw new Error("Nenhuma OP válida encontrada no SD4 para o material e status informados.");
      }

      // 2. Parse Production Plan (TSV)
      const lines = rawPlan.split('\n');
      if (lines.length < 2) {
        throw new Error("O plano de produção parece vazio ou inválido.");
      }

      let headerIndex = -1;
      let headers: string[] = [];
      const columnMap: Record<string, keyof ProductionRow> = {
        'pedido': 'pedido',
        'op': 'op',
        'ordem': 'op',
        'entrega programada': 'entregaProgramada',
        'entrega': 'entrega',
        'cliente': 'cliente',
        'cod produto': 'codProduto',
        'código': 'codProduto',
        'setor': 'setor',
        'descrição': 'descricao',
        'observação': 'observacao',
        'obs': 'observacao',
        'quantidade': 'quantidade',
        'qtd': 'quantidade'
      };

      const cleanHeader = (h: string) => h.toLowerCase().trim().replace(/[._-]/g, ' ');

      for (let i = 0; i < Math.min(lines.length, 20); i++) {
        const row = lines[i].split('\t').map(cleanHeader);
        if (row.includes('op') || row.includes('ordem') || row.includes('pedido')) {
          headerIndex = i;
          headers = row;
          break;
        }
      }

      if (headerIndex === -1) {
        headers = [
          'pedido', 'op', 'entrega programada', 'entrega', 'cliente', 
          'cod produto', 'setor', 'descrição', 'observação', 'quantidade'
        ];
      }

      const results: ProductionRow[] = [];
      for (let i = headerIndex + 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        const cells = lines[i].split('\t');
        const row: any = {};
        let opFound = '';

        if (headerIndex === -1) {
          row.pedido = cells[0]?.trim() || '';
          row.op = cells[1]?.trim() || '';
          row.entregaProgramada = cells[2]?.trim() || '';
          row.entrega = cells[3]?.trim() || '';
          row.cliente = cells[4]?.trim() || '';
          row.codProduto = cells[5]?.trim() || '';
          row.setor = cells[6]?.trim() || '';
          row.descricao = cells[7]?.trim() || '';
          row.observacao = cells[8]?.trim() || '';
          row.quantidade = cells[9]?.trim() || '';
          opFound = row.op;
        } else {
          headers.forEach((header, index) => {
            const schemaKey = columnMap[header];
            if (schemaKey) {
              const value = cells[index]?.trim() || '';
              row[schemaKey] = value;
              if (schemaKey === 'op') opFound = value;
            }
          });
        }

        if (!row.descricao && cells[7]) row.descricao = cells[7].trim();
        if (opFound && opSet.has(opFound)) {
          row.id = i; 
          results.push(row as ProductionRow);
        }
      }

      setData(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocorreu um erro desconhecido ao processar os dados.");
    } finally {
      setIsProcessing(false);
    }
  };

  const queryMaterial = (rawSD4: string, materialCode: string) => {
    try {
      const sd4Rows = getSD4Rows(rawSD4);
      return sd4Rows.filter(row => row.arrumar === materialCode);
    } catch (err) {
      return [];
    }
  };

  const queryOP = (rawSD4: string, opCode: string) => {
    try {
      const sd4Rows = getSD4Rows(rawSD4);
      const searchStr = opCode.trim().toUpperCase();
      return sd4Rows.filter(row => 
        row.op.trim().toUpperCase() === searchStr || 
        row.concatena.trim().toUpperCase().includes(searchStr)
      );
    } catch (err) {
      return [];
    }
  };

  const clearData = () => {
    setData([]);
    setError(null);
  };

  return {
    processData,
    queryMaterial,
    queryOP,
    clearData,
    data,
    savedPlan,
    savedSD4,
    isProcessing,
    error
  };
}
