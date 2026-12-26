/** Type tests for Table (#511). Checked by `pnpm typecheck`, never rendered. See Chip.typetest.tsx for how. */
import { Table, TableWrap } from './Table';

export const cases = (
  <>
    <TableWrap variant="wide"><Table variant="responsive" /></TableWrap>

    {/* @ts-expect-error `wide` is TableWrap's: on Table it did nothing */}
    <Table variant="wide" />
  </>
);
