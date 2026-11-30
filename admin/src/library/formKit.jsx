import { Save } from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { FormAlert } from '../components/forms/FormAlert.jsx';

export function FormCard({ children, onSubmit, formError, isSubmitting, readOnly, submitLabel = 'Save' }) {
  return (
    <Card>
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <FormAlert>{formError}</FormAlert>
        <fieldset disabled={readOnly} className="space-y-5 disabled:opacity-80">{children}</fieldset>
        {!readOnly && <Button type="submit" icon={Save} loading={isSubmitting}>{submitLabel}</Button>}
      </form>
    </Card>
  );
}

