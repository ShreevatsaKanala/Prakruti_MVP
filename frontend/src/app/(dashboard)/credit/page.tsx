"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { SourceLabel } from "@/components/farmer/source-label";
import { PageHeader } from "@/components/design-system/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { calcFee, CREDIT_FEE_RATE } from "@/lib/constants";
import { buildPriceForecast } from "@/lib/forecast/engine";
import { getEnwrCertificate } from "@/lib/profile/enwr";
import { type CreditLoanState } from "@/lib/prototype-state";

const PARTNER_COMPANY = "Prakruti Finance Partner";
const CREDIT_RATE = 4;
const CREDIT_LTV_MAX = 0.75;

const DEMO_PLEDGES = [
  { crop: "ragi", quantityQuintals: 20, warehouse: "Mysuru WDRA Warehouse", grade: "FAQ" },
  { crop: "groundnut", quantityQuintals: 15, warehouse: "Mandya Central WHR", grade: "Grade A" },
  { crop: "tur", quantityQuintals: 12, warehouse: "Hassan Agri Storage", grade: "FAQ" },
];

type Step = "select" | "apply" | "kyc" | "bank" | "approving" | "active" | "repayment";

function initialStepFromLoan(loan: CreditLoanState | null): Step {
  if (loan?.status === "active") return "active";
  if (loan?.status === "repaid") return "repayment";
  return "select";
}

function mapLoanFromApi(loan: CreditLoanState | null): CreditLoanState | null {
  if (!loan) return null;
  return loan;
}

export default function CreditPage() {
  const { api } = useAuth();
  const [loading, setLoading] = useState(true);
  const [loan, setLoan] = useState<CreditLoanState | null>(null);
  const [step, setStep] = useState<Step>("select");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [creditPercent, setCreditPercent] = useState(75);
  const [pan, setPan] = useState("");
  const [aadhaar, setAadhaar] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [ifsc, setIfsc] = useState("HDFC0001234");
  const [enwrOnFile] = useState(() => getEnwrCertificate());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void api.getCreditLoan().then((res) => {
      if (cancelled) return;
      const loaded = mapLoanFromApi(res.loan as CreditLoanState | null);
      setLoan(loaded);
      setStep(initialStepFromLoan(loaded));
      setLoading(false);
    }).catch(() => {
      if (!cancelled) {
        setError("Unable to load credit data. Please try again.");
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [api]);

  const pledge = DEMO_PLEDGES[selectedIdx];
  const forecast = useMemo(() => buildPriceForecast(pledge.crop, null), [pledge.crop]);
  const mandiPrice = forecast.currentPrice;
  const collateralValue = Math.round(mandiPrice * pledge.quantityQuintals);
  const maxCredit = Math.round(collateralValue * CREDIT_LTV_MAX);
  const creditAmount = Math.round(collateralValue * (creditPercent / 100));
  const creditFee = calcFee(creditAmount, CREDIT_FEE_RATE);
  const netCredit = creditAmount - creditFee;
  const enwrNumber = enwrOnFile.filename.replace(/\.pdf$/i, "") || `ENWR-KA-${pledge.crop.slice(0, 3).toUpperCase()}-001`;
  const monthlyInterest = Math.round(creditAmount * (CREDIT_RATE / 100) * (30 / 365));

  const persistLoan = useCallback(async (next: CreditLoanState | null) => {
    const res = await api.upsertCreditLoan(next);
    const loaded = mapLoanFromApi(res.loan as CreditLoanState | null);
    setLoan(loaded);
    return loaded;
  }, [api]);

  useEffect(() => {
    if (step !== "approving") return;
    const timer = window.setTimeout(() => {
      const active: CreditLoanState = {
        id: `LN-${Date.now().toString(36).toUpperCase()}`,
        crop: pledge.crop,
        quantityQuintals: pledge.quantityQuintals,
        mandiPricePerQuintal: mandiPrice,
        loanAmount: creditAmount,
        ratePercent: CREDIT_RATE,
        enwrNumber,
        status: "active",
        disbursedAt: new Date().toISOString(),
        partnerBank: PARTNER_COMPANY,
      };
      void persistLoan(active).then(() => setStep("active"));
    }, 2800);
    return () => window.clearTimeout(timer);
  }, [step, pledge, mandiPrice, creditAmount, enwrNumber, persistLoan]);

  function startApplication() {
    setStep("apply");
  }

  async function repayLoan() {
    if (!loan) return;
    const repaid = { ...loan, status: "repaid" as const };
    await persistLoan(repaid);
    setStep("repayment");
  }

  if (loading) return <Spinner />;

  return (
    <div className="mx-auto max-w-3xl space-y-6 animate-fade-up">
      <PageHeader
        eyebrow="Finance"
        title="Apply for credit"
        subtitle="Pledge stored produce via e-NWR and access working capital from Prakruti Finance Partner."
        meta={<SourceLabel source="demo" />}
      />

      {error && (
        <div className="rounded-xl border border-[var(--prakruti-orange)]/30 bg-[var(--prakruti-orange-light)]/30 p-4 text-sm text-[var(--prakruti-orange)]">
          {error}
        </div>
      )}

      {step === "select" ? (
        <Card className="space-y-4 p-5">
          <h2 className="font-semibold">Select your pledged stock</h2>
          <p className="text-sm text-[var(--prakruti-grey-dark)]">
            Choose which warehouse receipt to pledge. Credit offer up to {CREDIT_LTV_MAX * 100}% of current mandi value at {CREDIT_RATE}% annual rate.
          </p>
          <div className="space-y-3">
            {DEMO_PLEDGES.map((p, idx) => {
              const fc = buildPriceForecast(p.crop, null);
              const value = Math.round(fc.currentPrice * p.quantityQuintals);
              const offer = Math.round(value * CREDIT_LTV_MAX);
              return (
                <button
                  key={p.crop + p.warehouse}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`w-full rounded-xl border p-4 text-left transition ${
                    selectedIdx === idx
                      ? "border-[var(--prakruti-green)] bg-[var(--prakruti-green-light)]/30"
                      : "border-[var(--prakruti-grey)] hover:border-[var(--prakruti-green)]/40"
                  }`}
                >
                  <div className="flex justify-between gap-2">
                    <p className="font-semibold capitalize">{p.crop}</p>
                    <Badge tone="green" className="normal-case tracking-normal">Up to ₹{offer.toLocaleString("en-IN")}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-[var(--prakruti-grey-mid)]">
                    {p.quantityQuintals} q · {p.warehouse} · {p.grade}
                  </p>
                  <p className="mt-1 text-xs text-[var(--prakruti-grey-mid)]">
                    Mandi ₹{fc.currentPrice.toLocaleString("en-IN")}/q · Collateral ₹{value.toLocaleString("en-IN")}
                  </p>
                </button>
              );
            })}
          </div>
          <div className="rounded-xl border border-[var(--prakruti-green)]/30 bg-[var(--prakruti-green-light)]/40 p-4 text-sm">
            {enwrOnFile.uploaded ? (
              <p>
                e-NWR certificate on file ✓, from your Profile
                {" "}
                (<span className="font-mono">{enwrOnFile.filename}</span>)
              </p>
            ) : (
              <p>
                Upload an e-NWR on your Profile before applying.{" "}
                <Link href="/profile" className="font-semibold text-[var(--prakruti-green)]">Open Profile</Link>
              </p>
            )}
          </div>
          <Button className="w-full" disabled={!enwrOnFile.uploaded} onClick={startApplication}>
            Apply for credit
          </Button>
        </Card>
      ) : null}

      {step === "apply" ? (
        <Card className="space-y-5 p-5">
          <h2 className="font-semibold">Select credit amount</h2>
          <p className="text-sm text-[var(--prakruti-grey-dark)]">
            Choose how much credit you need. Up to {CREDIT_LTV_MAX * 100}% of your collateral value.
          </p>

          <div className="rounded-xl border-2 border-[var(--prakruti-brown)]/30 bg-[var(--prakruti-brown-light)]/30 p-5 font-mono text-sm">
            <div className="flex justify-between border-b border-[var(--prakruti-brown)]/20 pb-3">
              <span className="text-xs uppercase tracking-widest text-[var(--prakruti-grey-mid)]">WDRA e-NWR</span>
              <Badge tone="brown" className="normal-case tracking-normal">Pledged</Badge>
            </div>
            <p className="mt-4 text-lg font-bold">{enwrNumber}</p>
            <dl className="mt-4 grid gap-2 sm:grid-cols-2">
              <div><dt className="text-xs text-[var(--prakruti-grey-mid)]">Commodity</dt><dd className="capitalize">{pledge.crop}</dd></div>
              <div><dt className="text-xs text-[var(--prakruti-grey-mid)]">Quantity</dt><dd>{pledge.quantityQuintals} quintals</dd></div>
              <div><dt className="text-xs text-[var(--prakruti-grey-mid)]">Warehouse</dt><dd>{pledge.warehouse}</dd></div>
              <div><dt className="text-xs text-[var(--prakruti-grey-mid)]">Grade</dt><dd>{pledge.grade}</dd></div>
              <div><dt className="text-xs text-[var(--prakruti-grey-mid)]">Mandi reference</dt><dd>₹{mandiPrice.toLocaleString("en-IN")}/q</dd></div>
              <div><dt className="text-xs text-[var(--prakruti-grey-mid)]">Collateral value</dt><dd>₹{collateralValue.toLocaleString("en-IN")}</dd></div>
            </dl>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor="credit-slider" className="text-sm font-medium">Credit amount</label>
              <span className="text-2xl font-bold text-[var(--prakruti-green)]">₹{creditAmount.toLocaleString("en-IN")}</span>
            </div>
            <input
              id="credit-slider"
              type="range"
              min={0}
              max={75}
              step={5}
              value={creditPercent}
              onChange={(e) => setCreditPercent(Number(e.target.value))}
              className="w-full accent-[var(--prakruti-green)]"
            />
            <div className="flex justify-between text-xs text-[var(--prakruti-grey-mid)]">
              <span>₹0</span>
              <span>{creditPercent}% of collateral</span>
              <span>₹{maxCredit.toLocaleString("en-IN")} (75%)</span>
            </div>
          </div>

          <div className="rounded-xl bg-[var(--prakruti-green-light)]/30 p-4 text-sm">
            <p className="font-semibold">{PARTNER_COMPANY} credit offer</p>
            <p className="mt-1 text-3xl font-bold text-[var(--prakruti-green)]">₹{creditAmount.toLocaleString("en-IN")}</p>
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-[var(--prakruti-grey-dark)]">
              <div>Rate: {CREDIT_RATE}% p.a.</div>
              <div>Tenure: 90 days</div>
              <div>Platform fee ({CREDIT_FEE_RATE * 100}%): ₹{creditFee.toLocaleString("en-IN")}</div>
              <div>Net credit: ₹{netCredit.toLocaleString("en-IN")}</div>
              <div>Est. monthly interest: ₹{monthlyInterest.toLocaleString("en-IN")}</div>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setStep("select")}>Back</Button>
            <Button disabled={creditAmount === 0} onClick={() => setStep("kyc")}>
              Proceed to KYC
            </Button>
          </div>
        </Card>
      ) : null}

      {step === "kyc" ? (
        <Card className="space-y-4 p-5">
          <h2 className="font-semibold">KYC verification</h2>
          <p className="text-sm text-[var(--prakruti-grey-dark)]">Cosmetic fields only — not submitted to any backend.</p>
          <Input placeholder="PAN (e.g. ABCDE1234F)" value={pan} onChange={(e) => setPan(e.target.value.toUpperCase())} />
          <Input placeholder="Aadhaar last 4 digits" value={aadhaar} onChange={(e) => setAadhaar(e.target.value)} maxLength={4} />
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setStep("apply")}>Back</Button>
            <Button disabled={pan.length < 10 || aadhaar.length < 4} onClick={() => setStep("bank")}>
              Verify & continue
            </Button>
          </div>
        </Card>
      ) : null}

      {step === "bank" ? (
        <Card className="space-y-4 p-5">
          <h2 className="font-semibold">Disbursement account</h2>
          <p className="text-sm text-[var(--prakruti-grey-dark)]">Funds will be credited to your account via {PARTNER_COMPANY} (simulated).</p>
          <Input placeholder="Account number" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} />
          <Input placeholder="IFSC code" value={ifsc} onChange={(e) => setIfsc(e.target.value.toUpperCase())} />
          <div className="rounded-xl bg-[var(--prakruti-green-light)]/30 p-3 text-sm">
            <p>Net credit: <strong>₹{netCredit.toLocaleString("en-IN")}</strong></p>
            <p className="text-xs text-[var(--prakruti-grey-mid)]">Platform fee ₹{creditFee.toLocaleString("en-IN")} deducted upfront</p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setStep("kyc")}>Back</Button>
            <Button disabled={accountNumber.length < 8} onClick={() => setStep("approving")}>
              Submit Credit Application
            </Button>
          </div>
        </Card>
      ) : null}

      {step === "approving" ? (
        <Card className="p-10 text-center">
          <div className="mx-auto h-16 w-16 animate-spin rounded-full border-4 border-[var(--prakruti-grey)] border-t-[var(--prakruti-green)]" />
          <p className="mt-6 font-semibold">{PARTNER_COMPANY} is reviewing your pledge</p>
          <p className="mt-2 text-sm text-[var(--prakruti-grey-mid)]">Verifying e-NWR and mandi reference price…</p>
        </Card>
      ) : null}

      {step === "active" && loan ? (
        <Card className="space-y-4 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Credit active</h2>
            <Badge tone="green" className="normal-case tracking-normal">Active</Badge>
          </div>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div><dt className="text-[var(--prakruti-grey-mid)]">Credit ID</dt><dd className="font-mono">{loan.id}</dd></div>
            <div><dt className="text-[var(--prakruti-grey-mid)]">Provider</dt><dd>{loan.partnerBank}</dd></div>
            <div><dt className="text-[var(--prakruti-grey-mid)]">Amount</dt><dd className="text-lg font-bold">₹{loan.loanAmount.toLocaleString("en-IN")}</dd></div>
            <div><dt className="text-[var(--prakruti-grey-mid)]">Rate</dt><dd>{loan.ratePercent}% p.a.</dd></div>
            <div><dt className="text-[var(--prakruti-grey-mid)]">e-NWR</dt><dd className="font-mono text-xs">{loan.enwrNumber}</dd></div>
            <div><dt className="text-[var(--prakruti-grey-mid)]">Disbursed</dt><dd>{loan.disbursedAt ? new Date(loan.disbursedAt).toLocaleDateString("en-IN") : "—"}</dd></div>
          </dl>
          <p className="text-sm text-[var(--prakruti-grey-dark)]">
            Interest due (90 days): ₹{Math.round(loan.loanAmount * (loan.ratePercent / 100) * (90 / 365)).toLocaleString("en-IN")}
          </p>
          <Button onClick={() => repayLoan()}>Simulate Repayment</Button>
          <SourceLabel source="demo" />
        </Card>
      ) : null}

      {step === "repayment" && loan ? (
        <Card className="space-y-4 p-5 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--prakruti-green-light)] text-2xl">
            ✓
          </div>
          <h2 className="text-xl font-bold text-[var(--prakruti-green)]">Credit repaid</h2>
          <p className="text-sm text-[var(--prakruti-grey-dark)]">
            e-NWR {loan.enwrNumber} released from pledge. Your {loan.quantityQuintals} q {loan.crop} stock is free to withdraw.
          </p>
          <Button
            variant="secondary"
            onClick={() => {
              void persistLoan(null).then(() => setStep("select"));
            }}
          >
            Apply for another credit
          </Button>
        </Card>
      ) : null}
    </div>
  );
}
