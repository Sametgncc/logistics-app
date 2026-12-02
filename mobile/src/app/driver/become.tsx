import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Button, H4, Paragraph, Spinner, YStack } from 'tamagui';
import { z } from 'zod';
import { errorMessage } from '@/api/client';
import type { DriverDocumentType } from '@/api/types';
import { useMyDocuments, useUploadDocument } from '@/features/hooks';
import { documentStatusLabel, documentTypeLabel } from '@/lib/labels';
import { useSession } from '@/stores/session';
import { ChoiceField, Field, InfoCard, QueryState, Screen } from '@/ui';

const REQUIRED: DriverDocumentType[] = ['DRIVER_LICENSE', 'SRC_CERTIFICATE', 'PSYCHOTECHNICAL_CERTIFICATE'];

const schema = z.object({
  documentType: z.string().min(1, 'Belge türü seç'),
  fileUrl: z.url('Geçerli bir bağlantı gir'),
  description: z.string().max(255),
});
type Form = z.infer<typeof schema>;

/**
 * Sürücü ol: belgeleri yükle, admin onayını bekle.
 * TODO: Backend'de dosya yükleme yok, şimdilik fileUrl alanına bağlantı yazılıyor.
 * expo-image-picker / expo-document-picker + presigned URL ucu eklenince burası değişecek.
 */
export default function BecomeDriver() {
  const { user, refreshUser } = useSession();
  const docs = useMyDocuments();
  const upload = useUploadDocument();
  const { control, handleSubmit, reset } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { documentType: '', fileUrl: '', description: '' },
  });

  const onSubmit = handleSubmit(async (v) => {
    await upload.mutateAsync({
      documentType: v.documentType as DriverDocumentType,
      fileUrl: v.fileUrl,
      description: v.description || undefined,
    });
    reset();
  });

  return (
    <Screen>
      {user?.driverApproved ? (
        <Paragraph color="green10" fontWeight="600">
          Sürücü hesabın onaylı. Profil sekmesinden Sürücü moduna geçebilirsin.
        </Paragraph>
      ) : (
        <Paragraph color="color11">
          Sürücü olarak iş alabilmek için {REQUIRED.map((t) => documentTypeLabel[t]).join(', ')} belgelerini yükle.
          Onaylandığında bildirim alırsın.
        </Paragraph>
      )}

      <H4>Belgelerim</H4>
      <QueryState query={docs} empty="Henüz belge yüklemedin.">
        {(list) => (
          <YStack gap="2">
            {list.map((d) => (
              <InfoCard
                key={d.id}
                title={documentTypeLabel[d.documentType]}
                subtitle={d.rejectionReason ?? d.description ?? undefined}
                badge={documentStatusLabel[d.status]}
              />
            ))}
          </YStack>
        )}
      </QueryState>

      <H4 mt="3">Belge yükle</H4>
      <ChoiceField
        control={control}
        name="documentType"
        label="Belge türü"
        options={Object.entries(documentTypeLabel).map(([value, label]) => ({ value, label }))}
      />
      <Field control={control} name="fileUrl" label="Dosya bağlantısı" autoCapitalize="none" />
      <Field control={control} name="description" label="Açıklama" />
      {upload.error ? <Paragraph color="red10">{errorMessage(upload.error)}</Paragraph> : null}
      <Button theme="blue" onPress={() => onSubmit()} disabled={upload.isPending}>
        {upload.isPending ? <Spinner /> : 'Yükle'}
      </Button>
      <Button variant="outlined" onPress={() => refreshUser().catch(() => {})}>
        Onay durumunu yenile
      </Button>
    </Screen>
  );
}
