interface Txn {
  id: number;
  header: string;
  txnType: "CREDIT" | "DEBIT";
  amount: string;
  txnDate: string;
  isEditing?: boolean;
}
let txns: Txn[] = JSON.parse(localStorage.getItem("txns") || "[]");
 
let txnId =
  txns.length > 0 ? Math.max(...txns.map((t) => t.id)) + 1 : 1;
 
document.addEventListener("DOMContentLoaded", () => {
  const dateInput = document.getElementById("date") as HTMLInputElement;
  const headerInput = document.getElementById("header") as HTMLInputElement;
  const creditInput = document.getElementById("credit") as HTMLInputElement;
  const debitInput = document.getElementById("debit") as HTMLInputElement;
 
  const addBtn = document.getElementById("addBtn") as HTMLButtonElement;
  const tableBody = document.getElementById("dataBody") as HTMLElement;
 
  const totalsDiv = document.getElementById("totals") as HTMLElement;
  const balanceDiv = document.getElementById("balance") as HTMLElement;
 
  addBtn.addEventListener("click", () => {
    const credit = Number(creditInput.value) || 0;
    const debit = Number(debitInput.value) || 0;
 
    if (!dateInput.value || !headerInput.value || (credit === 0 && debit === 0)) {
      alert("Please fill all fields");
      return;
    }
 
    if (credit > 0 && debit > 0) {
      alert("Enter either Credit OR Debit");
      return;
    }
 
    let txnType: "CREDIT" | "DEBIT";
    let amount: string;
 
    if (credit > 0) {
      txnType = "CREDIT";
      amount = credit.toString();
    } else {
      txnType = "DEBIT";
      amount = debit.toString();
    }
 
    const txn: Txn = {
      id: txnId++,
      header: headerInput.value,
      txnType,
      amount,
      txnDate: dateInput.value,
      isEditing: false,
    };
 
    txns.push(txn);
    save();
    render();
    reset();
  });
 
  function render() {
    tableBody.innerHTML = "";
 
    let totalCredit = 0;
    let totalDebit = 0;
 
    txns.forEach((t) => {
      const row = document.createElement("tr");
      const amt = Number(t.amount);
 
      if (t.txnType === "CREDIT") totalCredit += amt;
      else totalDebit += amt;
 
      if (t.isEditing) {
        row.innerHTML = `
          <td>${t.id}</td>
          <td><input type="date" value="${t.txnDate}" id="d-${t.id}" class="form-control"></td>
          <td><input value="${t.header}" id="h-${t.id}" class="form-control"></td>
          <td><input type="number" value="${t.txnType === "CREDIT" ? t.amount : ""}" id="c-${t.id}" class="form-control"></td>
          <td><input type="number" value="${t.txnType === "DEBIT" ? t.amount : ""}" id="de-${t.id}" class="form-control"></td>
          <td>
            <button class="btn btn-success btn-sm" onclick="saveEdit(${t.id})">SAVE</button>
            <button class="btn btn-secondary btn-sm" onclick="cancelEdit(${t.id})">CANCEL</button>
          </td>
        `;
      } else {
        row.innerHTML = `
          <td>${t.id}</td>
          <td>${formatDate(t.txnDate)}</td>
          <td>${t.header}</td>
          <td>${t.txnType === "CREDIT" ? t.amount : ""}</td>
          <td>${t.txnType === "DEBIT" ? t.amount : ""}</td>
          <td>
            <button class="btn btn-primary btn-sm" onclick="editTxn(${t.id})">EDIT</button>
            <button class="btn btn-danger btn-sm" onclick="removeTxn(${t.id})">REMOVE</button>
          </td>
        `;
      }
 
      tableBody.appendChild(row);
    });
 
    totalsDiv.innerHTML = `Total Credit: ₹ ${totalCredit} | Total Debit: ₹ ${totalDebit}`;
    balanceDiv.innerHTML = `Balance: ₹ ${totalCredit - totalDebit}`;
  }
 
  function save() {
    localStorage.setItem("txns", JSON.stringify(txns));
  }
 
  function reset() {
    dateInput.value = "";
    headerInput.value = "";
    creditInput.value = "";
    debitInput.value = "";
  }
 
  function formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }
 
  (window as any).editTxn = (id: number) => {
    txns = txns.map((t) => ({ ...t, isEditing: t.id === id }));
    render();
  };
 
  (window as any).saveEdit = (id: number) => {
    const date = (document.getElementById(`d-${id}`) as HTMLInputElement).value;
    const header = (document.getElementById(`h-${id}`) as HTMLInputElement).value;
    const credit = Number((document.getElementById(`c-${id}`) as HTMLInputElement).value) || 0;
    const debit = Number((document.getElementById(`de-${id}`) as HTMLInputElement).value) || 0;
 
    if (credit > 0 && debit > 0) {
      alert("Enter only one value");
      return;
    }
 
    txns = txns.map((t) => {
      if (t.id === id) {
        return {
          ...t,
          txnDate: date,
          header,
          txnType: credit > 0 ? "CREDIT" : "DEBIT",
          amount: (credit > 0 ? credit : debit).toString(),
          isEditing: false,
        };
      }
      return t;
    });
 
    save();
    render();
  };
 
  (window as any).cancelEdit = () => {
    txns = txns.map((t) => ({ ...t, isEditing: false }));
    render();
  };
 
  (window as any).removeTxn = (id: number) => {
    txns = txns.filter((t) => t.id !== id);
    save();
    render();
  };
 
  render();
});
 