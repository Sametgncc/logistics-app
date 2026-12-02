import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form';
import { Button, Label, Text, XStack, YStack } from 'tamagui';

type Props<F extends FieldValues> = {
  control: Control<F>;
  name: Path<F>;
  label: string;
  options: { value: string | number; label: string }[];
};

/** Az seçenekli alanlar için çip listesi (şehir, araç tipi, araç seçimi). */
export function ChoiceField<F extends FieldValues>({ control, name, label, options }: Props<F>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <YStack gap="1">
          <Label>{label}</Label>
          <XStack flexWrap="wrap" gap="2">
            {options.map((o) => (
              <Button
                key={o.value}
                size="sm"
                theme={field.value === o.value ? 'blue' : undefined}
                onPress={() => field.onChange(o.value)}
              >
                {o.label}
              </Button>
            ))}
          </XStack>
          {fieldState.error ? (
            <Text color="red10" fontSize="2">
              {fieldState.error.message}
            </Text>
          ) : null}
        </YStack>
      )}
    />
  );
}
