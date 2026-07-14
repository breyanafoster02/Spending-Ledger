import { useState, useEffect } from "react";
import { Plus, Trash2, RotateCcw, TrendingDown } from "lucide-react";

const STORAGE_KEY = "ledger:state";

export default function SpendingLedger() {
  const [limit, setLimit] = useState(null);
  const [entries, setEntries] = useState([]);
  const [editingLimit, setEditingLimit] = useState(false);
  const [limitInput, setLimitInput] = useState("");
  const [amountInput, setAmountInput] = useState("");
  const [descInput, setDescInput] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        setLimit(typeof data.limit === "number" ? data.limit : null);
        setEntries(Array.isArray(data.entries) ? data.entries : []);
      }
    } catch (e) {
      console.error("Failed to load saved ledger:", e);
    }
  }, []);

  const persist = (nextLimit, nextEntries) => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ limit: nextLimit, entries: nextEntries })
      );
    } catch (e) {
      console.error("Storage error:", e);
    }
  };

  const spent = entries.reduce((sum, e) => sum + e.amount, 0);
  const balance = limit !== null ? limit - spent : null;
  const pctUsed = limit ? Math.min((spent / limit) * 100, 100) : 0;
  const overLimit = balance !== null && balance < 0;

  const handleSetLimit = () => {
    const val = parseFloat(limitInput);
    if (isNaN(val) || val <= 0) {
      setError("Enter a limit greater than 0.");
      return;
    }
    setError("");
    setLimit(val);
    setEditingLimit(false);
    persist(val, entries);
  };

  const handleAddEntry = () => {
    const val = parseFloat(amountInput);
    if (isNaN(val) || val <= 0) {
      setError("Enter an amount greater than 0.");
      return;
    }
    if (limit === null) {
      setError("Set a spending limit first.");
      return;
    }
    setError("");
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      amount: val,
      desc: descInput.trim() || "Untitled",
      date: new Date().toISOString(),
    };
    const nextEntries = [entry, ...entries];
    setEntries(nextEntries);
    setAmountInput("");
    setDescInput("");
    persist(limit, nextEntries);
  };

  const handleDelete = (id) => {
    const nextEntries = entries.filter((e) => e.id !== id);
    setEntries(nextEntries);
    persist(limit, nextEntries);
  };

  const handleResetPeriod = () => {
    setEntries([]);
    persist(limit, []);
  };

  const handleChangeLimit = () => {
    setLimitInput(limit !== null ? String(limit) : "");
    setEditingLimit(true);
  };

  const runningBalances = (() => {
    const chronological = [...entries].reverse();
    let running = limit || 0;
    const map = {};
    chronological.forEach((e) => {
      running -= e.amount;
      map[e.id] = running;
    });
    return map;
  })();

  return (
    <div className="min-h-screen bg-[#101815] text-[#EAE6DC] font-sans">
      <div className="max-w-md mx-auto px-5 py-8">
        <div className="mb-6">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#7A8C82] font-mono mb-1">
            Spending Ledger
          </p>
          <h1 className="text-2xl font-serif text-[#EAE6DC]">
            {new Date().toLocaleDateString(undefined, {
              month: "long",
              year: "numeric",
            })}
          </h1>
        </div>

        <div
          className={`rounded-lg border p-5 mb-4 transition-colors ${
            overLimit
              ? "border-[#B5473F] bg-[#2A1512]"
              : "border-[#2A362F] bg-[#161F1B]"
          }`}
        >
          {limit === null && !editingLimit ? (
            <div className="text-center py-4">
              <p className="text-[#9CA8A0] text-sm mb-3">
                No spending limit set yet.
              </p>
              <button
                onClick={() => setEditingLimit(true)}
                className="px-4 py-2 rounded-md bg-[#3E5C4E] text-[#EAE6DC] text-sm font-medium hover:bg-[#476857] transition-colors focus:outline-none focus:ring-2 focus:ring-[#6B9080]"
              >
                Set a limit
              </button>
            </div>
          ) : editingLimit ? (
            <div>
              <label className="text-[11px] uppercase tracking-[0.15em] text-[#7A8C82] font-mono block mb-2">
                Spending limit
              </label>
              <div className="flex gap-2">
                <div className="flex-1 flex items-center bg-[#0C1310] border border-[#2A362F] rounded-md px-3">
                  <span className="text-[#7A8C82] font-mono text-sm mr-1">
                    $
                  </span>
                  <input
                    autoFocus
                    type="number"
                    inputMode="decimal"
                    value={limitInput}
                    onChange={(e) => setLimitInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSetLimit()}
                    placeholder="0.00"
                    className="w-full bg-transparent py-2 text-[#EAE6DC] font-mono text-lg focus:outline-none placeholder:text-[#4A5750]"
                  />
                </div>
                <button
                  onClick={handleSetLimit}
                  className="px-4 rounded-md bg-[#3E5C4E] text-[#EAE6DC] text-sm font-medium hover:bg-[#476857] transition-colors focus:outline-none focus:ring-2 focus:ring-[#6B9080]"
                >
                  Save
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-baseline justify-between mb-1">
                <span className="text-[11px] uppercase tracking-[0.15em] text-[#7A8C82] font-mono">
                  Remaining
                </span>
                <button
                  onClick={handleChangeLimit}
                  className="text-[11px] text-[#7A8C82] underline decoration-dotted hover:text-[#AEBBB3] focus:outline-none"
                >
                  edit limit
                </button>
              </div>
              <p
                className={`text-4xl font-serif tabular-nums ${
                  overLimit ? "text-[#E08079]" : "text-[#EAE6DC]"
                }`}
              >
                {overLimit ? "−" : ""}${Math.abs(balance).toFixed(2)}
              </p>
              <div className="mt-3 h-1.5 rounded-full bg-[#0C1310] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    overLimit ? "bg-[#B5473F]" : "bg-[#6B9080]"
                  }`}
                  style={{ width: `${pctUsed}%` }}
                />
              </div>
              <div className="flex justify-between mt-2 text-xs font-mono text-[#7A8C82]">
                <span>${spent.toFixed(2)} spent</span>
                <span>${limit.toFixed(2)} limit</span>
              </div>
            </>
          )}
        </div>

        {limit !== null && !editingLimit && (
          <div className="rounded-lg border border-[#2A362F] bg-[#161F1B] p-4 mb-6">
            <div className="flex gap-2 mb-2">
              <div className="w-28 flex items-center bg-[#0C1310] border border-[#2A362F] rounded-md px-3">
                <span className="text-[#7A8C82] font-mono text-sm mr-1">
                  $
                </span>
                <input
                  type="number"
                  inputMode="decimal"
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddEntry()}
                  placeholder="0.00"
                  className="w-full bg-transparent py-2 text-[#EAE6DC] font-mono text-sm focus:outline-none placeholder:text-[#4A5750]"
                />
              </div>
              <input
                type="text"
                value={descInput}
                onChange={(e) => setDescInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddEntry()}
                placeholder="What was it for?"
                className="flex-1 bg-[#0C1310] border border-[#2A362F] rounded-md px-3 py-2 text-sm text-[#EAE6DC] focus:outline-none focus:border-[#6B9080] placeholder:text-[#4A5750]"
              />
            </div>
            <button
              onClick={handleAddEntry}
              className="w-full flex items-center justify-center gap-1.5 py-2 rounded-md bg-[#3E5C4E] text-[#EAE6DC] text-sm font-medium hover:bg-[#476857] transition-colors focus:outline-none focus:ring-2 focus:ring-[#6B9080]"
            >
              <Plus size={15} />
              Log spending
            </button>
            {error && <p className="text-[#E08079] text-xs mt-2">{error}</p>}
          </div>
        )}

        {entries.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-[11px] uppercase tracking-[0.15em] text-[#7A8C82] font-mono">
                Entries
              </p>
              <button
                onClick={handleResetPeriod}
                className="flex items-center gap-1 text-[11px] text-[#7A8C82] hover:text-[#AEBBB3] focus:outline-none"
              >
                <RotateCcw size={11} />
                reset period
              </button>
            </div>
            <div className="rounded-lg border border-[#2A362F] overflow-hidden divide-y divide-[#2A362F]">
              {entries.map((e) => (
                <div
                  key={e.id}
                  className="flex items-center justify-between bg-[#161F1B] px-4 py-3 group"
                >
                  <div className="min-w-0">
                    <p className="text-sm text-[#EAE6DC] truncate">
                      {e.desc}
                    </p>
                    <p className="text-[11px] font-mono text-[#7A8C82]">
                      {new Date(e.date).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      })}{" "}
                      · bal ${runningBalances[e.id].toFixed(2)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono text-sm text-[#E08079]">
                      −${e.amount.toFixed(2)}
                    </span>
                    <button
                      onClick={() => handleDelete(e.id)}
                      className="text-[#4A5750] hover:text-[#E08079] focus:outline-none opacity-0 group-hover:opacity-100 transition-opacity"
                      aria-label="Delete entry"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {limit !== null && entries.length === 0 && (
          <div className="text-center py-10 text-[#4A5750]">
            <TrendingDown size={22} className="mx-auto mb-2 opacity-50" />
            <p className="text-sm">Nothing logged yet this period.</p>
          </div>
        )}
      </div>
    </div>
  );
}
