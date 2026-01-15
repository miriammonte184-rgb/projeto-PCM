import React, { useState, useEffect } from 'react';
import { useProcessor, type SD4Row } from '@/hooks/use-processor';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Printer, 
  Play, 
  Trash2, 
  FileSpreadsheet, 
  Filter, 
  ClipboardList,
  AlertCircle,
  Hash,
  LayoutDashboard,
  Search,
  Database,
  Menu,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type TabType = 'producao' | 'consulta_material' | 'consulta_op';

export default function Dashboard() {
  const { processData, queryMaterial, queryOP, clearData, data, savedPlan, savedSD4, isProcessing, error } = useProcessor();
  const [activeTab, setActiveTab] = useState<TabType>('producao');
  const [rawPlan, setRawPlan] = useState('');
  const [rawSD4, setRawSD4] = useState('');
  const [materialCode, setMaterialCode] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Consultation state
  const [consultMaterial, setConsultMaterial] = useState('');
  const [consultResults, setConsultResults] = useState<SD4Row[]>([]);

  const [consultOP, setConsultOP] = useState('');
  const [opResults, setOpResults] = useState<SD4Row[]>([]);

  // Load saved data into local state when hook provides it
  useEffect(() => {
    if (savedPlan) setRawPlan(savedPlan);
    if (savedSD4) setRawSD4(savedSD4);
  }, [savedPlan, savedSD4]);

  const handleProcess = () => {
    processData(rawPlan, rawSD4, materialCode);
  };

  const handleConsult = () => {
    const results = queryMaterial(rawSD4, consultMaterial);
    setConsultResults(results);
  };

  const handleConsultOP = () => {
    const results = queryOP(rawSD4, consultOP);
    setOpResults(results);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleClear = () => {
    if (confirm('Deseja realmente limpar todos os dados do sistema?')) {
      setRawPlan('');
      setRawSD4('');
      setMaterialCode('');
      setConsultMaterial('');
      setConsultResults([]);
      setConsultOP('');
      setOpResults([]);
      clearData();
      localStorage.clear();
      fetch('/api/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ savedPlan: '', savedSD4: '' })
      });
    }
  };

  const NavigationItems = () => (
    <>
      <div className="px-4 py-2 text-[11px] font-bold text-[#A0AEC0] uppercase tracking-wider">Menu Principal</div>
      <button 
        onClick={() => { setActiveTab('producao'); setIsMobileMenuOpen(false); }}
        className={`w-full flex items-center gap-3 rounded-xl px-4 py-3 font-semibold transition-all ${activeTab === 'producao' ? 'bg-[#F0F4FF] text-[#4F46E5] shadow-sm' : 'text-[#718096] hover:bg-[#F7FAFC]'}`}
      >
        <ClipboardList className="h-5 w-5" />
        <span>Produção / Impressão</span>
      </button>
      
      <div className="mt-4 px-4 py-2 text-[11px] font-bold text-[#A0AEC0] uppercase tracking-wider">Consultas</div>
      
      <button 
        onClick={() => { setActiveTab('consulta_material'); setIsMobileMenuOpen(false); }}
        className={`w-full flex items-center gap-3 rounded-xl px-4 py-3 font-semibold transition-all ${activeTab === 'consulta_material' ? 'bg-[#F0F4FF] text-[#4F46E5] shadow-sm' : 'text-[#718096] hover:bg-[#F7FAFC]'}`}
      >
        <Search className="h-5 w-5" />
        <span>Consultar Material</span>
      </button>

      <button 
        onClick={() => { setActiveTab('consulta_op'); setIsMobileMenuOpen(false); }}
        className={`w-full flex items-center gap-3 rounded-xl px-4 py-3 font-semibold transition-all ${activeTab === 'consulta_op' ? 'bg-[#F0F4FF] text-[#4F46E5] shadow-sm' : 'text-[#718096] hover:bg-[#F7FAFC]'}`}
      >
        <Database className="h-5 w-5" />
        <span>Materiais por OP</span>
      </button>
    </>
  );

  const headerTitle = () => {
    switch (activeTab) {
      case 'producao': return 'Painel de Operações';
      case 'consulta_material': return 'Consulta por Material';
      case 'consulta_op': return 'Materiais por OP';
    }
  };

  const headerDesc = () => {
    switch (activeTab) {
      case 'producao': return 'Gerenciamento de material e filtragem de plano de produção.';
      case 'consulta_material': return 'Consulta operacional de OPs, estoque e pedidos de compra por material.';
      case 'consulta_op': return 'Visualização de todos os materiais empenhados em uma Ordem de Produção.';
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FC] font-sans text-[#2D3748]">
      <div className="flex h-screen overflow-hidden flex-col lg:flex-row">
        
        {/* Mobile Header */}
        <header className="no-print lg:hidden flex items-center justify-between p-4 bg-white border-b border-[#E2E8F0] sticky top-0 z-50">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#4F46E5] text-white">
              <LayoutDashboard className="h-5 w-5" />
            </div>
            <h1 className="text-lg font-bold text-[#1A202C]">PCM Panel</h1>
          </div>
          <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
        </header>

        {/* Mobile Menu Drawer */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="no-print lg:hidden absolute top-[65px] left-0 w-full bg-white z-40 border-b border-[#E2E8F0] p-4 shadow-xl"
            >
              <nav className="space-y-2">
                <NavigationItems />
              </nav>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Desktop Sidebar */}
        <aside className="no-print hidden w-72 flex-col bg-white border-r border-[#E2E8F0] shadow-[4px_0_24px_rgba(0,0,0,0.02)] lg:flex">
          <div className="p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#4F46E5] text-white shadow-lg shadow-[#4F46E5]/20">
                <LayoutDashboard className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-[#1A202C]">PCM Panel</h1>
                <p className="text-[10px] uppercase tracking-widest font-semibold text-[#A0AEC0]">Production System</p>
              </div>
            </div>
          </div>
          
          <nav className="flex-1 px-4 py-4 space-y-2">
            <NavigationItems />
          </nav>

          <div className="p-6">
            <div className="rounded-2xl bg-[#EDF2F7] p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-2 opacity-10">
                <Database className="h-12 w-12" />
              </div>
              <p className="text-xs font-bold text-[#4A5568] mb-1">Status Sincronia</p>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-[11px] font-medium text-[#718096]">Cloud Sync Ativo</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 overflow-auto">
          <div className="container mx-auto p-4 md:p-10 max-w-[1400px]">
            
            {/* Professional Header */}
            <header className="no-print mb-6 md:mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <div className="flex items-center gap-2 text-[#4F46E5] font-semibold text-sm mb-2">
                  <span>Dashboard</span>
                  <span className="text-[#CBD5E0]">/</span>
                  <span className="text-[#718096]">{headerTitle()}</span>
                </div>
                <h2 className="text-2xl md:text-3xl font-extrabold text-[#1A202C] tracking-tight">
                  {headerTitle()}
                </h2>
                <p className="text-[#718096] mt-1 text-sm md:text-lg">
                  {headerDesc()}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                 <Button variant="outline" onClick={handleClear} className="w-full sm:w-auto h-12 px-6 rounded-xl border-[#E2E8F0] text-[#4A5568] hover:bg-[#F7FAFC] transition-all gap-2 font-semibold">
                    <Trash2 className="h-5 w-5" />
                    Limpar Tudo
                 </Button>
                 {activeTab === 'producao' && data.length > 0 && (
                  <Button variant="secondary" onClick={handlePrint} className="hidden lg:flex h-12 px-6 rounded-xl bg-white border border-[#E2E8F0] text-[#1A202C] hover:bg-[#F7FAFC] shadow-sm transition-all gap-2 font-bold">
                    <Printer className="h-5 w-5 text-[#4F46E5]" />
                    Imprimir Relatório
                  </Button>
                 )}
              </div>
            </header>

            <AnimatePresence mode="wait">
              {activeTab === 'producao' && (
                <motion.div
                  key="producao"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                >
                  <div className="no-print grid gap-6 lg:grid-cols-12 mb-10">
                    <div className="lg:col-span-5 space-y-6">
                      <Card className="rounded-2xl border-[#E2E8F0] shadow-sm overflow-hidden">
                        <div className="bg-[#F8FAFC] px-6 py-4 border-b border-[#E2E8F0]">
                          <CardTitle className="flex items-center gap-3 text-base font-bold text-[#2D3748]">
                            <Hash className="h-4 w-4 text-[#4F46E5]" />
                            Código do Material (ARRUMAR)
                          </CardTitle>
                        </div>
                        <CardContent className="p-6">
                          <Input 
                            placeholder="Ex: 0000007138"
                            value={materialCode}
                            onChange={(e) => setMaterialCode(e.target.value)}
                            className="h-12 rounded-xl font-mono text-lg"
                          />
                        </CardContent>
                      </Card>

                      <Card className="rounded-2xl border-[#E2E8F0] shadow-sm overflow-hidden">
                        <div className="bg-[#F8FAFC] px-6 py-4 border-b border-[#E2E8F0]">
                          <CardTitle className="flex items-center gap-3 text-base font-bold text-[#2D3748]">
                            <FileSpreadsheet className="h-4 w-4 text-[#4F46E5]" />
                            Base de Dados SD4
                          </CardTitle>
                        </div>
                        <CardContent className="p-6">
                          <Textarea 
                            placeholder="Cole a SD4 aqui..." 
                            className="min-h-[200px] lg:min-h-[280px] rounded-xl font-mono text-xs bg-[#FBFCFE]"
                            value={rawSD4}
                            onChange={(e) => setRawSD4(e.target.value)}
                          />
                        </CardContent>
                      </Card>
                    </div>

                    <div className="lg:col-span-7">
                      <Card className="rounded-2xl border-[#E2E8F0] shadow-sm overflow-hidden h-full flex flex-col">
                        <div className="bg-[#F8FAFC] px-6 py-4 border-b border-[#E2E8F0]">
                          <CardTitle className="flex items-center gap-3 text-base font-bold text-[#2D3748]">
                            <ClipboardList className="h-4 w-4 text-[#4F46E5]" />
                            Plano de Produção Principal
                          </CardTitle>
                        </div>
                        <CardContent className="p-6 md:p-8 flex-1 flex flex-col gap-6">
                          <div className="flex-1">
                            <Textarea 
                              placeholder="Cole o plano aqui..." 
                              className="h-full min-h-[300px] lg:min-h-[460px] rounded-2xl font-mono text-xs bg-[#FBFCFE] p-4 md:p-6"
                              value={rawPlan}
                              onChange={(e) => setRawPlan(e.target.value)}
                            />
                          </div>
                          
                          {error && (
                            <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600 border border-red-100 flex items-start gap-3">
                              <AlertCircle className="h-5 w-5 shrink-0" />
                              <span className="font-medium">{error}</span>
                            </div>
                          )}

                          <Button 
                            onClick={handleProcess} 
                            disabled={isProcessing || !rawPlan || !rawSD4 || !materialCode}
                            className="w-full h-14 md:h-16 rounded-2xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-base md:text-lg font-bold shadow-lg"
                          >
                            {isProcessing ? 'Processando...' : 'Gerar Relatório'}
                          </Button>
                        </CardContent>
                      </Card>
                    </div>
                  </div>

                  {/* Results Table (Produção) */}
                  {data.length > 0 && (
                    <div className="space-y-6">
                      <div className="no-print">
                        <h3 className="text-xl font-extrabold text-[#1A202C]">Relatório Processado</h3>
                        <p className="text-sm text-[#718096]">{data.length} OPs encontradas.</p>
                      </div>
                      <Card className="rounded-2xl border-[#E2E8F0] shadow-lg overflow-hidden print:shadow-none print:border-0">
                        <div className="overflow-x-auto">
                          <Table className="min-w-[1000px] lg:w-full border-collapse">
                            <TableHeader>
                              <TableRow className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                                <TableHead className="w-[80px] font-bold text-[#4A5568] px-4 py-4 text-xs uppercase">Pedido</TableHead>
                                <TableHead className="w-[120px] font-bold text-[#1A202C] px-4 py-4 text-xs uppercase">OP</TableHead>
                                <TableHead className="w-[90px] font-bold text-[#4A5568] px-4 py-4 text-xs uppercase text-center">Prog.</TableHead>
                                <TableHead className="w-[150px] font-bold text-[#4A5568] px-4 py-4 text-xs uppercase">Cliente</TableHead>
                                <TableHead className="font-bold text-[#1A202C] px-4 py-4 text-xs uppercase">Descrição</TableHead>
                                <TableHead className="w-[60px] text-right font-bold text-[#1A202C] px-4 py-4 text-xs uppercase">Qtd</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {data.map((row, index) => (
                                <TableRow key={index} className="border-b border-[#EDF2F7] hover:bg-[#F7FAFC]">
                                  <TableCell className="px-4 py-3 text-[12px] text-[#718096]">{row.pedido}</TableCell>
                                  <TableCell className="px-4 py-3 text-[13px] font-bold text-[#1A202C] font-mono">{row.op}</TableCell>
                                  <TableCell className="px-4 py-3 text-[12px] text-[#718096] text-center">{row.entregaProgramada}</TableCell>
                                  <TableCell className="px-4 py-3 text-[12px] font-semibold text-[#4A5568]">{row.cliente}</TableCell>
                                  <TableCell className="px-4 py-3 text-[12px] font-bold text-[#1A202C] leading-tight">{row.descricao}</TableCell>
                                  <TableCell className="px-4 py-3 text-[13px] text-right font-black text-[#1A202C]">{row.quantidade}</TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      </Card>
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'consulta_material' && (
                <motion.div
                  key="consulta_material"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <Card className="rounded-2xl border-[#E2E8F0] shadow-sm overflow-hidden">
                    <div className="bg-[#F8FAFC] px-6 py-4 border-b border-[#E2E8F0]">
                      <CardTitle className="flex items-center gap-3 text-base font-bold text-[#2D3748]">
                        <Search className="h-4 w-4 text-[#4F46E5]" />
                        Consultar Material
                      </CardTitle>
                    </div>
                    <CardContent className="p-6 flex flex-col sm:flex-row gap-4">
                      <Input 
                        placeholder="Digite o código (ARRUMAR)..."
                        value={consultMaterial}
                        onChange={(e) => setConsultMaterial(e.target.value)}
                        className="h-12 rounded-xl font-mono text-lg flex-1"
                      />
                      <Button 
                        onClick={handleConsult}
                        className="h-12 px-8 rounded-xl bg-[#4F46E5] font-bold w-full sm:w-auto"
                      >
                        Buscar OPs
                      </Button>
                    </CardContent>
                  </Card>

                  {consultResults.length > 0 ? (
                    <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-1">
                      <Card className="hidden md:block rounded-2xl border-[#E2E8F0] shadow-md overflow-hidden">
                        <div className="overflow-x-auto">
                          <Table className="w-full border-collapse">
                            <TableHeader>
                              <TableRow className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                                <TableHead className="font-bold text-[#1A202C] px-6 py-4">OP</TableHead>
                                <TableHead className="font-bold text-[#4A5568] px-6 py-4">Status</TableHead>
                                <TableHead className="font-bold text-[#4A5568] px-6 py-4 text-center">Estoque</TableHead>
                                <TableHead className="font-bold text-[#4A5568] px-6 py-4">PC / Data</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {consultResults.map((row, index) => (
                                <TableRow key={index} className="border-b border-[#EDF2F7]">
                                  <TableCell className="px-6 py-4 font-bold font-mono">{row.concatena || row.op}</TableCell>
                                  <TableCell className="px-6 py-4 text-xs font-medium uppercase">{row.status}</TableCell>
                                  <TableCell className="px-6 py-4 text-center font-bold">{row.estoque}</TableCell>
                                  <TableCell className="px-6 py-4 text-xs font-mono">{row.pc} {row.dataPc && `(${row.dataPc})`}</TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      </Card>

                      <div className="md:hidden space-y-4">
                        {consultResults.map((row, index) => (
                          <Card key={index} className="p-4 rounded-xl border-[#E2E8F0] shadow-sm bg-white">
                            <div className="flex justify-between items-start mb-3">
                              <span className="text-sm font-bold font-mono text-[#4F46E5]">{row.concatena || row.op}</span>
                              <span className="text-[10px] px-2 py-1 bg-indigo-50 text-indigo-600 rounded-lg font-bold uppercase">{row.status}</span>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <p className="text-[10px] text-[#A0AEC0] uppercase font-bold">Estoque</p>
                                <p className="text-sm font-bold">{row.estoque}</p>
                              </div>
                              <div>
                                <p className="text-[10px] text-[#A0AEC0] uppercase font-bold">PC / Data</p>
                                <p className="text-sm font-mono truncate">{row.pc || '-'} {row.dataPc && `(${row.dataPc})`}</p>
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    </div>
                  ) : consultMaterial && (
                    <div className="text-center p-12 border-2 border-dashed border-[#E2E8F0] rounded-2xl bg-white">
                      <p className="text-[#718096]">Nenhum dado encontrado.</p>
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'consulta_op' && (
                <motion.div
                  key="consulta_op"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <Card className="rounded-2xl border-[#E2E8F0] shadow-sm overflow-hidden">
                    <div className="bg-[#F8FAFC] px-6 py-4 border-b border-[#E2E8F0]">
                      <CardTitle className="flex items-center gap-3 text-base font-bold text-[#2D3748]">
                        <Database className="h-4 w-4 text-[#4F46E5]" />
                        Consultar Materiais por OP
                      </CardTitle>
                    </div>
                    <CardContent className="p-6 flex flex-col sm:flex-row gap-4">
                      <Input 
                        placeholder="Digite o código da OP..."
                        value={consultOP}
                        onChange={(e) => setConsultOP(e.target.value)}
                        className="h-12 rounded-xl font-mono text-lg flex-1"
                      />
                      <Button 
                        onClick={handleConsultOP}
                        className="h-12 px-8 rounded-xl bg-[#4F46E5] font-bold w-full sm:w-auto"
                      >
                        Buscar Materiais
                      </Button>
                    </CardContent>
                  </Card>

                  {opResults.length > 0 ? (
                    <div className="space-y-4">
                      {/* Desktop Table */}
                      <Card className="hidden lg:block rounded-2xl border-[#E2E8F0] shadow-md overflow-hidden">
                        <div className="overflow-x-auto">
                          <Table className="w-full border-collapse">
                            <TableHeader>
                              <TableRow className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                                <TableHead className="font-bold text-[#4A5568] px-4 py-4 text-xs uppercase">Produto</TableHead>
                                <TableHead className="font-bold text-[#4A5568] px-4 py-4 text-xs uppercase">Código (ARRUMAR)</TableHead>
                                <TableHead className="font-bold text-[#1A202C] px-4 py-4 text-xs uppercase">Descrição</TableHead>
                                <TableHead className="font-bold text-[#4A5568] px-4 py-4 text-xs uppercase text-center">Empenho</TableHead>
                                <TableHead className="font-bold text-[#4A5568] px-4 py-4 text-xs uppercase text-center">Estoque</TableHead>
                                <TableHead className="font-bold text-[#4A5568] px-4 py-4 text-xs uppercase">Status</TableHead>
                                <TableHead className="font-bold text-[#4A5568] px-4 py-4 text-xs uppercase">PC / Data</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {opResults.map((row, index) => (
                                <TableRow key={index} className="border-b border-[#EDF2F7] hover:bg-[#F7FAFC]">
                                  <TableCell className="px-4 py-3 text-xs font-mono">{row.produto}</TableCell>
                                  <TableCell className="px-4 py-3 text-xs font-bold font-mono text-[#4F46E5]">{row.arrumar}</TableCell>
                                  <TableCell className="px-4 py-3 text-xs font-medium">{row.descricao}</TableCell>
                                  <TableCell className="px-4 py-3 text-xs text-center font-bold">{row.qtdEmpenho}</TableCell>
                                  <TableCell className="px-4 py-3 text-xs text-center font-bold text-green-600">{row.estoque}</TableCell>
                                  <TableCell className="px-4 py-3 text-[10px] font-bold uppercase">{row.status}</TableCell>
                                  <TableCell className="px-4 py-3 text-[10px] font-mono">{row.pc} {row.dataPc && `(${row.dataPc})`}</TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      </Card>

                      {/* Mobile/Tablet Cards */}
                      <div className="lg:hidden grid gap-4 sm:grid-cols-2">
                        {opResults.map((row, index) => (
                          <Card key={index} className="p-5 rounded-2xl border-[#E2E8F0] shadow-sm bg-white">
                            <div className="flex justify-between items-start mb-4">
                              <div className="space-y-1">
                                <p className="text-[10px] text-[#A0AEC0] uppercase font-bold tracking-wider">Material</p>
                                <p className="text-base font-bold font-mono text-[#4F46E5]">{row.arrumar}</p>
                              </div>
                              <span className="text-[10px] px-2 py-1 bg-gray-100 text-gray-600 rounded-lg font-bold uppercase">{row.status}</span>
                            </div>
                            
                            <div className="mb-4">
                              <p className="text-[10px] text-[#A0AEC0] uppercase font-bold tracking-wider mb-1">Descrição</p>
                              <p className="text-sm font-medium leading-tight">{row.descricao}</p>
                              <p className="text-[11px] text-[#718096] mt-1 font-mono">{row.produto}</p>
                            </div>

                            <div className="grid grid-cols-2 gap-6 pt-4 border-t border-gray-50">
                              <div>
                                <p className="text-[10px] text-[#A0AEC0] uppercase font-bold tracking-wider">Empenho / Estoque</p>
                                <p className="text-sm font-bold">{row.qtdEmpenho} <span className="text-[#CBD5E0] mx-1">/</span> <span className="text-green-600">{row.estoque}</span></p>
                              </div>
                              <div>
                                <p className="text-[10px] text-[#A0AEC0] uppercase font-bold tracking-wider">PC / Data</p>
                                <p className="text-sm font-mono truncate">{row.pc || '-'} {row.dataPc && `(${row.dataPc})`}</p>
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    </div>
                  ) : consultOP && (
                    <div className="text-center p-12 border-2 border-dashed border-[#E2E8F0] rounded-2xl bg-white">
                      <p className="text-[#718096] font-medium">Nenhum material encontrado para esta OP.</p>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
            
          </div>
        </main>
      </div>
    </div>
  );
}
