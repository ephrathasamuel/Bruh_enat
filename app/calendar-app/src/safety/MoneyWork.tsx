// Money and work (owner, 5 Dec): 1 learn what money control is, 2 act: her own access, who can help, work paths.
// General information only: no promises, no unchecked numbers; phones only through services.json cards.
import { t } from '../i18n/t';

const list = (prefix: string, n: number) => <ol>{Array.from({ length: n }, (_, i) => <li key={i}>{t(`${prefix}${i + 1}`)}</li>)}</ol>;

export function MoneyWork({ Card }: { Card(props: { id: string }): React.ReactElement }) {
  return (
    <>
      <h2>{t('money.learnTitle')}</h2>
      <p>{t('money.what')}</p>
      {list('money.sign', 4)}
      <p><strong>{t('money.notFault')}</strong></p>
      <h2>{t('money.ownTitle')}</h2>
      <p>{t('money.ownSafe')}</p>
      {list('money.own', 5)}
      <h2>{t('money.helpTitle')}</h2>
      {list('money.help', 3)}
      <Card id="svc.7711" /><Card id="svc.ewla" />
      <h2>{t('money.workTitle')}</h2>
      {list('money.work', 4)}
      <p>{t('money.workSafe')}</p>
      <p className="what">{t('money.general')}</p>
    </>
  );
}
