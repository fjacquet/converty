"use client";

import { Minus, Plus, RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { EquivalentsGrid } from "@/components/converter/equivalents-grid";
import { ResultHero } from "@/components/converter/result-hero";
import { SegmentedControl } from "@/components/converter/segmented-control";
import { parseLocaleNumber } from "@/components/converter/slider-field";
import { SwapButton } from "@/components/converter/swap-button";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { convertCookingUnit } from "@/lib/converters/cooking/cooking-units";
import { type CookingUnit, isVolumeUnit } from "@/lib/converters/cooking/types";
import { INGREDIENT_DENSITIES } from "@/lib/data/cooking-densities";
import { useFormatNumber } from "@/lib/format/use-format-number";
import { useCookingUnitsStore } from "@/stores/cooking-units-store";

const VOLUME_UNITS: CookingUnit[] = ["ml", "l", "cup", "tbsp", "tsp", "fl-oz"];
const WEIGHT_UNITS: CookingUnit[] = ["g", "kg", "oz", "lb"];
const INGREDIENT_CATEGORIES = ["flour", "sugar", "liquid", "dairy", "fat", "other"] as const;
const COARSE_UNITS: CookingUnit[] = ["ml", "g"]; // everything else steps by a quarter
const MAX_AMOUNT = 1_000_000;

type Mode = "volume" | "weight";

export function CookingUnitsCalculator() {
  const t = useTranslations("calculator.cooking.units");
  const tv = useTranslations("common.validation");
  const commonT = useTranslations("common");
  const fmt = useFormatNumber();

  const {
    amount,
    fromUnit,
    toUnit,
    ingredientId,
    result,
    error,
    setAmount,
    setFromUnit,
    setToUnit,
    setIngredientId,
    swapUnits,
    calculate,
    reset,
  } = useCookingUnitsStore();

  useEffect(() => {
    calculate();
  }, [calculate]);

  const mode: Mode = isVolumeUnit(fromUnit) ? "volume" : "weight";
  const needsIngredient = isVolumeUnit(fromUnit) !== isVolumeUnit(toUnit);
  const unitLabel = (u: string) => t(`unit.${u}`);

  // Quantity field: text state so a half-typed "1," is not clobbered; follows external changes.
  const [text, setText] = useState(() => fmt.value(amount));
  const [fieldError, setFieldError] = useState<string | null>(null);
  const committed = useRef(amount);
  useEffect(() => {
    if (amount !== committed.current) {
      committed.current = amount;
      setText(fmt.value(amount));
      setFieldError(null);
    }
  }, [amount, fmt]);

  function commit(n: number) {
    committed.current = n;
    setAmount(n);
  }
  function onText(raw: string) {
    setText(raw);
    const n = parseLocaleNumber(raw);
    if (n === null || !Number.isFinite(n)) setFieldError(tv("invalidNumber"));
    else if (n <= 0) setFieldError(tv("positiveNumber"));
    else if (n > MAX_AMOUNT)
      setFieldError(tv("outOfRange", { min: fmt.value(0), max: fmt.value(MAX_AMOUNT) }));
    else {
      setFieldError(null);
      commit(n);
    }
  }
  const step = COARSE_UNITS.includes(fromUnit) ? 1 : 0.25;
  function bump(dir: 1 | -1) {
    const next = Math.round((amount + dir * step) * 100) / 100;
    if (next <= 0 || next > MAX_AMOUNT) return;
    setText(fmt.value(next));
    setFieldError(null);
    commit(next);
  }

  function onModeChange(m: Mode) {
    if (m === mode) return;
    setFromUnit(m === "volume" ? "cup" : "g");
    setToUnit(m === "volume" ? "ml" : "kg");
  }

  // Equivalents of the entered amount in every unit of its family (no density needed).
  const family = mode === "volume" ? VOLUME_UNITS : WEIGHT_UNITS;
  const inFamily = (u: CookingUnit) => {
    const r = convertCookingUnit({ amount, fromUnit, toUnit: u });
    return r.ok ? r.value.convertedAmount : Number.NaN;
  };
  const items =
    mode === "volume"
      ? (["ml", "cl", "dl", "l", "tsp", "tbsp", "fl-oz", "cup"] as const).map((u) => ({
          unit: u,
          value: u === "cl" ? inFamily("ml") / 10 : u === "dl" ? inFamily("ml") / 100 : inFamily(u),
        }))
      : family.map((u) => ({ unit: u, value: inFamily(u) }));

  const unitGroups = (units: CookingUnit[]) => (
    <SelectGroup>
      <SelectLabel>{t(`mode.${isVolumeUnit(units[0]) ? "volume" : "weight"}`)}</SelectLabel>
      {units.map((u) => (
        <SelectItem key={u} value={u}>
          {unitLabel(u)}
        </SelectItem>
      ))}
    </SelectGroup>
  );

  const heroValue = result
    ? (result.convertedAmountFractional ?? fmt.value(result.convertedAmount))
    : "—";
  const readable = result?.readable
    ? t("readable", { value: fmt.readable(result.readable) ?? "" })
    : null;
  const notice = needsIngredient && !ingredientId ? t("selectIngredientNotice") : error;

  return (
    <div className="space-y-3 rounded-lg border bg-card p-3">
      <ResultHero
        label={t("result")}
        value={heroValue}
        unit={result ? unitLabel(result.convertedUnit) : undefined}
        readable={readable}
      >
        {result?.ingredientName && (
          <p className="text-sm text-muted-foreground">
            {t("forIngredient")} : {result.ingredientName}
          </p>
        )}
        {notice && <p className="text-sm text-muted-foreground">{notice}</p>}
      </ResultHero>

      <SegmentedControl
        aria-label={t("mode.label")}
        value={mode}
        onValueChange={onModeChange}
        options={[
          { value: "volume", label: t("mode.volume") },
          { value: "weight", label: t("mode.weight") },
        ]}
      />

      <div className="space-y-1.5">
        <Label htmlFor="cooking-amount">{t("quantity")}</Label>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            className="h-11 w-11 shrink-0"
            aria-label={t("decrease")}
            onClick={() => bump(-1)}
          >
            <Minus className="h-5 w-5" aria-hidden="true" />
          </Button>
          <input
            id="cooking-amount"
            inputMode="decimal"
            value={text}
            onChange={(e) => onText(e.target.value)}
            onBlur={() => {
              if (!fieldError) setText(fmt.value(amount));
            }}
            aria-invalid={fieldError ? "true" : undefined}
            aria-describedby={fieldError ? "cooking-amount-error" : undefined}
            className="h-11 min-w-0 flex-1 rounded-md border bg-card px-2 text-center tabular-nums"
          />
          <Button
            type="button"
            variant="outline"
            className="h-11 w-11 shrink-0"
            aria-label={t("increase")}
            onClick={() => bump(1)}
          >
            <Plus className="h-5 w-5" aria-hidden="true" />
          </Button>
        </div>
        {fieldError && (
          <p id="cooking-amount-error" role="alert" className="text-sm text-destructive">
            {fieldError}
          </p>
        )}
      </div>

      <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1 space-y-1.5">
          <Label htmlFor="fromUnit">{t("from")}</Label>
          <Select value={fromUnit} onValueChange={(v) => setFromUnit(v as CookingUnit)}>
            <SelectTrigger id="fromUnit" className="h-11">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>{unitGroups(family)}</SelectContent>
          </Select>
        </div>
        <SwapButton onClick={swapUnits} />
        <div className="min-w-0 flex-1 space-y-1.5">
          <Label htmlFor="toUnit">{t("to")}</Label>
          <Select value={toUnit} onValueChange={(v) => setToUnit(v as CookingUnit)}>
            <SelectTrigger id="toUnit" className="h-11">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {unitGroups(VOLUME_UNITS)}
              {unitGroups(WEIGHT_UNITS)}
            </SelectContent>
          </Select>
        </div>
      </div>

      {needsIngredient && (
        <div className="space-y-1.5">
          <Label htmlFor="ingredient">{t("ingredient")}</Label>
          <Select value={ingredientId} onValueChange={setIngredientId}>
            <SelectTrigger id="ingredient" className="h-11">
              <SelectValue placeholder={t("selectIngredient")} />
            </SelectTrigger>
            <SelectContent>
              {INGREDIENT_CATEGORIES.map((c) => (
                <SelectGroup key={c}>
                  <SelectLabel>{t(`ingredientCategories.${c}`)}</SelectLabel>
                  {INGREDIENT_DENSITIES.filter((i) => i.category === c).map((ing) => (
                    <SelectItem key={ing.id} value={ing.id}>
                      {ing.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              ))}
            </SelectContent>
          </Select>
          <p className="text-sm text-muted-foreground">{t("ingredientHint")}</p>
        </div>
      )}

      <EquivalentsGrid
        title={t("equivalents")}
        items={items.map((i) => ({
          unit: unitLabel(i.unit),
          value: fmt.value(i.value),
          selected: i.unit === toUnit,
        }))}
        footnote={t("footnote")}
      />

      <div className="flex justify-end">
        <Button
          variant="outline"
          className="h-11"
          onClick={() => {
            reset();
            calculate();
          }}
        >
          <RotateCcw className="mr-2 h-4 w-4" aria-hidden="true" />
          {commonT("reset")}
        </Button>
      </div>
    </div>
  );
}
