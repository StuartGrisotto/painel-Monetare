import { useMemo } from "react";

const STAGES = [
  { key: "UC_6AAQ9Q",          label: "Novas propostas"     },
  { key: "C26:UC_ZP9AI2",      label: "Novas propostas"     },
  { key: "UC_5NN4RE",          label: "Checklist"           },
  { key: "UC_JJV3IE",          label: "Standby"             },
  { key: "NEW",                label: "Análise de crédito"  },
  { key: "PREPARATION",        label: "Análise de garantia" },
  { key: "PREPAYMENT_INVOICE", label: "Montagem de dossiê"  },
  { key: "EXECUTING",          label: "Análise jurídica"    },
  { key: "FINAL_INVOICE",      label: "Emissão de contrato" },
  { key: "UC_B7JG7I",          label: "Assinatura"          },
  { key: "UC_PZ1IF9",          label: "Registro"            },
  { key: "UC_9NOKGC",          label: "Liberação de recurso"},
];

// Agrupa labels duplicados (Novas propostas tem 2 stage_ids)
const LABELS_ORDER = [...new Set(STAGES.map(s => s.label))];

export function useGraficoPipeOperacional(negocios) {
  return useMemo(() => {
    if (!negocios?.length) return LABELS_ORDER.map(label => ({ fase: label, qty: 0, total: 0 }));

    const stageToLabel = {};
    STAGES.forEach(s => { stageToLabel[s.key] = s.label; });

    const map = {};
    LABELS_ORDER.forEach(l => { map[l] = { qty: 0, total: 0 }; });

    negocios.forEach(n => {
      const label = stageToLabel[n.stagE_ID];
      if (!label) return;
      map[label].qty += 1;
      const v = parseFloat(n.opportunity);
      map[label].total += isNaN(v) ? 0 : v;
    });

    return LABELS_ORDER.map(label => ({
      fase:  label,
      qty:   map[label].qty,
      total: map[label].total,
    }));
  }, [negocios]);
}