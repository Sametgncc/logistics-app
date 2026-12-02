import { Placeholder, Screen } from '@/ui';

export default function ForgotPassword() {
  return (
    <Screen>
      <Placeholder
        title="Şifremi unuttum"
        note="Backend'de /auth/forgot-password ve /auth/reset-password güvenlik listesinde var ama uç noktaları henüz yazılmadı. Eklenince bu ekran e-posta → kod → yeni şifre akışıyla tamamlanacak."
        endpoints={['/auth/forgot-password', '/auth/reset-password']}
      />
    </Screen>
  );
}
