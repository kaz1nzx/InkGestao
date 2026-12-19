// Gerado a partir do Supabase (projeto Ink Gestão).
// Para atualizar: npx supabase gen types typescript --project-id ubpdsxnvrvfezdzvajnx > src/lib/database.types.ts

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

type FK<Name extends string, Cols extends string[], Ref extends string> = {
  foreignKeyName: Name
  columns: Cols
  isOneToOne: false
  referencedRelation: Ref
  referencedColumns: ["id", "tatuador_id"]
}

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      acertos: {
        Row: {
          created_at: string
          id: string
          observacoes: string | null
          pago_em: string
          periodo_fim: string
          periodo_inicio: string
          profissional_id: string
          tatuador_id: string
          valor: number
        }
        Insert: {
          created_at?: string
          id?: string
          observacoes?: string | null
          pago_em?: string
          periodo_fim: string
          periodo_inicio: string
          profissional_id: string
          tatuador_id?: string
          valor: number
        }
        Update: Partial<Database["public"]["Tables"]["acertos"]["Insert"]>
        Relationships: [
          FK<"acertos_profissional_id_tatuador_id_fkey", ["profissional_id", "tatuador_id"], "profissionais">,
        ]
      }
      agendamentos: {
        Row: {
          cliente_id: string
          concluido_em: string | null
          created_at: string
          fim: string
          id: string
          inicio: string
          observacoes: string | null
          orcamento_id: string | null
          profissional_id: string | null
          servico_id: string | null
          status: Database["public"]["Enums"]["status_agendamento"]
          tatuador_id: string
          updated_at: string
          valor_sinal: number
          valor_total: number
        }
        Insert: {
          cliente_id: string
          concluido_em?: string | null
          created_at?: string
          fim: string
          id?: string
          inicio: string
          observacoes?: string | null
          orcamento_id?: string | null
          profissional_id?: string | null
          servico_id?: string | null
          status?: Database["public"]["Enums"]["status_agendamento"]
          tatuador_id?: string
          updated_at?: string
          valor_sinal?: number
          valor_total?: number
        }
        Update: Partial<Database["public"]["Tables"]["agendamentos"]["Insert"]>
        Relationships: [
          FK<"agendamentos_cliente_id_tatuador_id_fkey", ["cliente_id", "tatuador_id"], "clientes">,
          FK<"agendamentos_orcamento_id_tatuador_id_fkey", ["orcamento_id", "tatuador_id"], "orcamentos">,
          FK<"agendamentos_profissional_id_tatuador_id_fkey", ["profissional_id", "tatuador_id"], "profissionais">,
          FK<"agendamentos_servico_id_tatuador_id_fkey", ["servico_id", "tatuador_id"], "servicos">,
        ]
      }
      anamneses: {
        Row: {
          aceita_termo: boolean
          assinado_em: string
          assinatura: string
          autoriza_imagem: boolean
          cliente_id: string
          created_at: string
          id: string
          observacoes: string | null
          respostas: Json
          tatuador_id: string
        }
        Insert: {
          aceita_termo: boolean
          assinado_em?: string
          assinatura: string
          autoriza_imagem?: boolean
          cliente_id: string
          created_at?: string
          id?: string
          observacoes?: string | null
          respostas?: Json
          tatuador_id?: string
        }
        Update: Partial<Database["public"]["Tables"]["anamneses"]["Insert"]>
        Relationships: [
          FK<"anamneses_cliente_id_tatuador_id_fkey", ["cliente_id", "tatuador_id"], "clientes">,
        ]
      }
      assinaturas: {
        Row: {
          aviso_vencimento: string | null
          created_at: string
          plano: Database["public"]["Enums"]["plano"]
          tatuador_id: string
          updated_at: string
          valido_ate: string
        }
        Insert: {
          aviso_vencimento?: string | null
          created_at?: string
          plano: Database["public"]["Enums"]["plano"]
          tatuador_id: string
          updated_at?: string
          valido_ate: string
        }
        Update: Partial<Database["public"]["Tables"]["assinaturas"]["Insert"]>
        Relationships: []
      }
      clientes: {
        Row: {
          created_at: string
          data_nascimento: string | null
          email: string | null
          id: string
          instagram: string | null
          nome: string
          observacoes: string | null
          tatuador_id: string
          telefone: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          data_nascimento?: string | null
          email?: string | null
          id?: string
          instagram?: string | null
          nome: string
          observacoes?: string | null
          tatuador_id?: string
          telefone?: string | null
          updated_at?: string
        }
        Update: Partial<Database["public"]["Tables"]["clientes"]["Insert"]>
        Relationships: []
      }
      despesas: {
        Row: {
          acerto_id: string | null
          categoria: string
          created_at: string
          data: string
          descricao: string
          id: string
          observacoes: string | null
          paga: boolean
          tatuador_id: string
          updated_at: string
          valor: number
        }
        Insert: {
          acerto_id?: string | null
          categoria?: string
          created_at?: string
          data?: string
          descricao: string
          id?: string
          observacoes?: string | null
          paga?: boolean
          tatuador_id?: string
          updated_at?: string
          valor: number
        }
        Update: Partial<Database["public"]["Tables"]["despesas"]["Insert"]>
        Relationships: []
      }
      estoque_movimentos: {
        Row: {
          created_at: string
          id: string
          observacao: string | null
          produto_id: string
          quantidade: number
          tatuador_id: string
          tipo: string
        }
        Insert: {
          created_at?: string
          id?: string
          observacao?: string | null
          produto_id: string
          quantidade: number
          tatuador_id?: string
          tipo: string
        }
        Update: Partial<Database["public"]["Tables"]["estoque_movimentos"]["Insert"]>
        Relationships: [
          FK<"estoque_movimentos_produto_id_tatuador_id_fkey", ["produto_id", "tatuador_id"], "produtos">,
        ]
      }
      orcamentos: {
        Row: {
          cliente_id: string
          colorida: boolean
          created_at: string
          estilo: string | null
          id: string
          ideia: string
          local_corpo: string | null
          observacoes: string | null
          profissional_id: string | null
          sessoes_estimadas: number
          status: Database["public"]["Enums"]["status_orcamento"]
          tamanho: string | null
          tatuador_id: string
          updated_at: string
          validade: string
          valor_sinal: number
          valor_total: number
        }
        Insert: {
          cliente_id: string
          colorida?: boolean
          created_at?: string
          estilo?: string | null
          id?: string
          ideia: string
          local_corpo?: string | null
          observacoes?: string | null
          profissional_id?: string | null
          sessoes_estimadas?: number
          status?: Database["public"]["Enums"]["status_orcamento"]
          tamanho?: string | null
          tatuador_id?: string
          updated_at?: string
          validade?: string
          valor_sinal?: number
          valor_total?: number
        }
        Update: Partial<Database["public"]["Tables"]["orcamentos"]["Insert"]>
        Relationships: [
          FK<"orcamentos_cliente_id_tatuador_id_fkey", ["cliente_id", "tatuador_id"], "clientes">,
          FK<"orcamentos_profissional_id_tatuador_id_fkey", ["profissional_id", "tatuador_id"], "profissionais">,
        ]
      }
      pagamentos: {
        Row: {
          agendamento_id: string
          created_at: string
          forma: string | null
          id: string
          observacoes: string | null
          pago_em: string
          tatuador_id: string
          tipo: string
          valor: number
        }
        Insert: {
          agendamento_id: string
          created_at?: string
          forma?: string | null
          id?: string
          observacoes?: string | null
          pago_em?: string
          tatuador_id?: string
          tipo?: string
          valor: number
        }
        Update: Partial<Database["public"]["Tables"]["pagamentos"]["Insert"]>
        Relationships: [
          FK<"pagamentos_agendamento_id_tatuador_id_fkey", ["agendamento_id", "tatuador_id"], "agendamentos">,
        ]
      }
      cobrancas: {
        Row: {
          asaas_payment_id: string | null
          conta_id: string
          criado_em: string
          id: string
          paga_em: string | null
          plano: Database["public"]["Enums"]["plano"]
          status: "pendente" | "paga" | "estornada"
          valor: number
        }
        Insert: {
          asaas_payment_id?: string | null
          conta_id: string
          criado_em?: string
          id?: string
          paga_em?: string | null
          plano: Database["public"]["Enums"]["plano"]
          status?: "pendente" | "paga" | "estornada"
          valor: number
        }
        Update: Partial<Database["public"]["Tables"]["cobrancas"]["Insert"]>
        Relationships: []
      }
      perfis: {
        Row: {
          asaas_customer_id: string | null
          created_at: string
          id: string
          meta_mensal: number | null
          nome: string
          nome_estudio: string | null
          telefone: string | null
          updated_at: string
        }
        Insert: {
          asaas_customer_id?: string | null
          created_at?: string
          id: string
          meta_mensal?: number | null
          nome?: string
          nome_estudio?: string | null
          telefone?: string | null
          updated_at?: string
        }
        Update: Partial<Database["public"]["Tables"]["perfis"]["Insert"]>
        Relationships: []
      }
      produtos: {
        Row: {
          ativo: boolean
          categoria: string
          created_at: string
          custo_unitario: number
          estoque_minimo: number
          id: string
          nome: string
          quantidade: number
          tatuador_id: string
          unidade: string
          updated_at: string
        }
        Insert: {
          ativo?: boolean
          categoria?: string
          created_at?: string
          custo_unitario?: number
          estoque_minimo?: number
          id?: string
          nome: string
          quantidade?: number
          tatuador_id?: string
          unidade?: string
          updated_at?: string
        }
        Update: Partial<Database["public"]["Tables"]["produtos"]["Insert"]>
        Relationships: []
      }
      profissionais: {
        Row: {
          ativo: boolean
          comissao_percentual: number
          cor: string
          created_at: string
          id: string
          nome: string
          tatuador_id: string
          telefone: string | null
          updated_at: string
        }
        Insert: {
          ativo?: boolean
          comissao_percentual?: number
          cor?: string
          created_at?: string
          id?: string
          nome: string
          tatuador_id?: string
          telefone?: string | null
          updated_at?: string
        }
        Update: Partial<Database["public"]["Tables"]["profissionais"]["Insert"]>
        Relationships: []
      }
      servicos: {
        Row: {
          ativo: boolean
          created_at: string
          descricao: string | null
          duracao_minutos: number
          id: string
          nome: string
          preco: number
          tatuador_id: string
          updated_at: string
        }
        Insert: {
          ativo?: boolean
          created_at?: string
          descricao?: string | null
          duracao_minutos?: number
          id?: string
          nome: string
          preco?: number
          tatuador_id?: string
          updated_at?: string
        }
        Update: Partial<Database["public"]["Tables"]["servicos"]["Insert"]>
        Relationships: []
      }
    }
    Views: {
      agendamentos_detalhados: {
        Row: {
          cliente_id: string | null
          cliente_nome: string | null
          cliente_telefone: string | null
          concluido_em: string | null
          created_at: string | null
          fim: string | null
          id: string | null
          inicio: string | null
          observacoes: string | null
          orcamento_id: string | null
          profissional_cor: string | null
          profissional_id: string | null
          profissional_nome: string | null
          saldo_devedor: number | null
          servico_id: string | null
          servico_nome: string | null
          sinal_quitado: boolean | null
          sinal_recebido: number | null
          status: Database["public"]["Enums"]["status_agendamento"] | null
          tatuador_id: string | null
          total_pago: number | null
          updated_at: string | null
          valor_sinal: number | null
          valor_total: number | null
        }
        Relationships: []
      }
      resumo_mensal: {
        Row: {
          atendimentos: number | null
          despesas: number | null
          faturamento: number | null
          lucro: number | null
          mes: string | null
          recebido: number | null
          tatuador_id: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      avisos_vencimento_pendentes: {
        Args: Record<PropertyKey, never>
        Returns: {
          conta_id: string
          email: string
          nome: string | null
          plano: Database["public"]["Enums"]["plano"]
          valido_ate: string
          dias: number
        }[]
      }
      marcar_aviso_vencimento: { Args: { p_conta: string; p_valido_ate: string; p_enviado: boolean }; Returns: boolean }
      admin_cancelar: { Args: { p_conta: string; p_devolver?: boolean }; Returns: undefined }
      admin_contas: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          email: string
          nome: string | null
          nome_estudio: string | null
          telefone: string | null
          criado_em: string
          ultimo_acesso: string | null
          plano: Database["public"]["Enums"]["plano"] | null
          valido_ate: string | null
          total_pago: number
          clientes: number
          sessoes: number
        }[]
      }
      admin_dar_dias_teste: { Args: { p_conta: string; p_dias: number }; Returns: string }
      admin_dar_plano: { Args: { p_conta: string; p_plano: Database["public"]["Enums"]["plano"]; p_valor: number }; Returns: string }
      admin_vendas: { Args: Record<PropertyKey, never>; Returns: {
          id: string
          conta_id: string | null
          conta_email: string
          conta_nome: string | null
          plano: Database["public"]["Enums"]["plano"]
          valor: number
          inicio: string
          valido_ate: string
          status: "ativa" | "cancelada" | "devolvida"
          cancelada_em: string | null
          criado_em: string
          origem: "manual" | "asaas"
          asaas_payment_id: string | null
        }[] }
      confirmar_cobranca: { Args: { p_asaas_id: string; p_valor: number }; Returns: string | null }
      estornar_cobranca: { Args: { p_asaas_id: string }; Returns: undefined }
      eh_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      clientes_sem_retorno: {
        Args: { p_dias?: number }
        Returns: {
          cliente_id: string
          nome: string
          telefone: string
          ultima_visita: string
        }[]
      }
      comissoes_periodo: {
        Args: { p_ate: string; p_de: string }
        Returns: {
          comissao: number
          cor: string
          ja_acertado: number
          nome: string
          percentual: number
          profissional_id: string
          recebido: number
          sessoes: number
        }[]
      }
      faturamento_por_servico: {
        Args: { p_ate: string; p_de: string }
        Returns: {
          atendimentos: number
          faturamento: number
          servico: string
          servico_id: string
        }[]
      }
      plano_ativo: { Args: Record<PropertyKey, never>; Returns: boolean }
      ranking_clientes: {
        Args: { p_ate: string; p_de: string; p_limite?: number }
        Returns: {
          atendimentos: number
          cliente_id: string
          nome: string
          total: number
          ultima_visita: string
        }[]
      }
    }
    Enums: {
      plano: "mensal" | "semestral" | "anual" | "teste"
      status_agendamento: "agendado" | "confirmado" | "concluido" | "cancelado" | "faltou"
      status_orcamento: "novo" | "analise" | "enviado" | "aprovado" | "agendado" | "concluido" | "perdido"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type PublicSchema = Database["public"]

export type Tables<T extends keyof (PublicSchema["Tables"] & PublicSchema["Views"])> =
  (PublicSchema["Tables"] & PublicSchema["Views"])[T] extends { Row: infer R } ? R : never

export type TablesInsert<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Insert"]

export type TablesUpdate<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Update"]

export type Enums<T extends keyof PublicSchema["Enums"]> = PublicSchema["Enums"][T]
