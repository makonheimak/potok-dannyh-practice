import { StackSimple } from "@phosphor-icons/react";

export function Brand({ compact = false }) {
  return (
    <a className="brand" href="#top" aria-label="Поток Данных — на главную">
      <span className="brand__mark">
        <StackSimple size={compact ? 19 : 23} weight="duotone" />
      </span>
      <span>
        <strong>Поток Данных</strong>
        {!compact && <small>Платформа бизнес-аналитики</small>}
      </span>
    </a>
  );
}
