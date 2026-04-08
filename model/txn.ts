export interface Txn {
  id: number;
  header: string;
  txnType: "CREDIT" | "DEBIT";
  amount: string;
  txnDate: string;
  isEditing?: boolean;
}