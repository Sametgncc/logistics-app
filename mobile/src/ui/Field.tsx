import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form';
import { Input, Label, Text, YStack, type InputProps } from 'tamagui';

type Props<F extends FieldValues> = {
  control: Control<F>;
  name: Path<F>;
  label: string;
} & Omit<InputProps, 'value' | 'onChangeText'>;

/** react-hook-form'a bağlı etiketli metin alanı; hata mesajını altında gösterir. */
export function Field<F extends FieldValues>({ control, name, label, ...input }: Props<F>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <YStack gap="1">
          <Label htmlFor={name}>{label}</Label>
          <Input
            id={name}
            value={field.value == null ? '' : String(field.value)}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            borderColor={fieldState.error ? 'red8' : undefined}
            {...input}
          />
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
