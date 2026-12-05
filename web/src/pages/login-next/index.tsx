import { useAuth } from '@/hooks/auth-hooks';
import { useNavigatePage } from '@/hooks/logic-hooks/navigate-hooks';
import { useLogin, useRegister } from '@/hooks/use-login-request';
import { useSystemConfig } from '@/hooks/use-system-request';
import { rsaPsw } from '@/utils';
import { useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, ButtonLoading } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, UseFormReturn } from 'react-hook-form';
import { z } from 'zod';
import { NICKNAME_PATTERN } from '../user-setting/profile/constants';
import FlipCard3D, { FlipFaceContext } from './card';
import { LanguageSwitch } from './language-switch';

type LoginFormContentProps = {
  isLoginPage: boolean;
  title: string;
  form: UseFormReturn<any>;
  loading: boolean;
  onCheck: (params: any) => Promise<void>;
  changeTitle: () => void;
  registerEnabled: boolean;
  t: ReturnType<typeof useTranslation>['t'];
};

function LoginFormContent({
  isLoginPage,
  title,
  form,
  loading,
  onCheck,
  changeTitle,
  registerEnabled,
  t,
}: LoginFormContentProps) {
  const face = useContext(FlipFaceContext);
  const isActiveFace = isLoginPage ? face === 'front' : face === 'back';

  return (
    <div className="w-full min-w-0">
      <div className="mb-8 space-y-2">
        <h1 className="break-words text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl">
          {title === 'login' ? t('loginTitle') : t('signUpTitle')}
        </h1>
      </div>
      <div className="w-full">
        <Form {...form}>
          <form
            className="flex flex-col gap-5 text-text-primary"
            data-testid="auth-form"
            data-active={isActiveFace ? 'true' : undefined}
            onSubmit={form.handleSubmit(onCheck)}
          >
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel required>{t('emailLabel')}</FormLabel>
                  <FormControl>
                    <Input
                      data-testid="auth-email"
                      placeholder={t('emailPlaceholder')}
                      autoComplete="email"
                      className="h-12 rounded-lg border bg-bg-component px-4 placeholder:text-text-secondary/80"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {title === 'register' && (
              <FormField
                control={form.control}
                name="nickname"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel required>{t('nicknameLabel')}</FormLabel>
                    <FormControl>
                      <Input
                        data-testid="auth-nickname"
                        placeholder={t('nicknamePlaceholder')}
                        autoComplete="username"
                        className="h-12 rounded-lg border bg-bg-component px-4 placeholder:text-text-secondary/80"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel required>{t('passwordLabel')}</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        data-testid="auth-password"
                        type={'password'}
                        placeholder={t('passwordPlaceholder')}
                        className="h-12 rounded-lg border bg-bg-component px-4 placeholder:text-text-secondary/80"
                        autoComplete={
                          title === 'login'
                            ? 'current-password'
                            : 'new-password'
                        }
                        {...field}
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {title === 'login' && (
              <FormField
                control={form.control}
                name="remember"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex gap-2 group">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={(checked) => {
                            field.onChange(checked);
                          }}
                          className="group-hover:border-border-default group-hover:bg-border-button"
                        />
                      </FormControl>
                      <FormLabel
                        className={cn('cursor-pointer', {
                          'text-text-secondary': !field.value,
                          'text-text-primary': field.value,
                        })}
                      >
                        {t('rememberMe')}
                      </FormLabel>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            <ButtonLoading
              data-testid="auth-submit"
              type="submit"
              loading={loading}
              size="xl"
              className="mt-1 w-full rounded-lg bg-brand-highlight font-semibold text-brand-panel hover:bg-brand-highlight/90 focus-visible:bg-brand-highlight/90 focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base"
            >
              {title === 'login' ? t('login') : t('continue')}
            </ButtonLoading>
          </form>
        </Form>

        {(title === 'register' || (title === 'login' && registerEnabled)) && (
          <p className="mt-5 border-t border-border-button pt-4 text-sm text-text-secondary">
            {title === 'login' ? t('signInTip') : t('signUpTip')}
            <Button
              data-testid={
                title === 'login' ? 'auth-toggle-register' : 'auth-toggle-login'
              }
              variant={'transparent'}
              onClick={changeTitle}
              className="border-none font-semibold text-brand-accent hover:bg-transparent hover:text-brand-accent hover:underline focus-visible:bg-bg-card"
            >
              {title === 'login' ? t('signUp') : t('login')}
            </Button>
          </p>
        )}
      </div>
    </div>
  );
}

const Login = () => {
  const [title, setTitle] = useState('login');
  const { navigateToHome } = useNavigatePage();
  const { login, loading: signLoading } = useLogin();
  const { register, loading: registerLoading } = useRegister();
  const { t } = useTranslation('translation', { keyPrefix: 'login' });
  const { t: tSetting } = useTranslation('translation', {
    keyPrefix: 'setting',
  });
  const [isLoginPage, setIsLoginPage] = useState(true);

  const loading = signLoading || registerLoading;
  const { config } = useSystemConfig();
  const registerEnabled =
    config?.registerEnabled === 1 || config?.registerEnabled === true;

  const { isLogin } = useAuth();
  useEffect(() => {
    if (isLogin) {
      navigateToHome();
    }
  }, [isLogin, navigateToHome]);

  const changeTitle = () => {
    setIsLoginPage(title !== 'login');
    if (title === 'login' && !registerEnabled) {
      return;
    }

    setTimeout(() => {
      setTitle(title === 'login' ? 'register' : 'login');
    }, 200);
  };

  const FormSchema = z
    .object({
      nickname: z.string(),
      email: z
        .string()
        .email()
        .min(1, { message: t('emailPlaceholder') }),
      password: z.string().min(1, { message: t('passwordPlaceholder') }),
      remember: z.boolean().optional(),
    })
    .superRefine((data, ctx) => {
      if (title !== 'register') return;
      if (!data.nickname) {
        ctx.addIssue({
          path: ['nickname'],
          message: 'nicknamePlaceholder',
          code: z.ZodIssueCode.custom,
        });
        return;
      }
      if (!NICKNAME_PATTERN.test(data.nickname)) {
        ctx.addIssue({
          path: ['nickname'],
          message: tSetting('usernameInvalidCharacters'),
          code: z.ZodIssueCode.custom,
        });
      }
    });
  type FormValues = z.infer<typeof FormSchema>;
  const form = useForm<FormValues>({
    defaultValues: {
      nickname: '',
      email: '',
      password: '',
      remember: false,
    },
    resolver: zodResolver(FormSchema),
  });

  const onCheck = async (params: FormValues) => {
    try {
      const rsaPassWord = rsaPsw(params.password) as string;

      if (title === 'login') {
        const code = await login({
          email: `${params.email}`.trim(),
          password: rsaPassWord,
        });
        if (code === 0) {
          navigateToHome();
        }
      } else {
        const code = await register({
          nickname: params.nickname,
          email: params.email,
          password: rsaPassWord,
        });
        if (code === 0) {
          setTitle('login');
        }
      }
    } catch (errorInfo) {
      console.log('Failed:', errorInfo);
    }
  };

  return (
    <main className="size-full overflow-y-auto bg-bg-base">
      <div className="mx-auto grid min-h-full max-w-[1920px] md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <aside className="relative isolate m-3 hidden flex-col justify-between overflow-hidden rounded-2xl border border-brand-highlight/15 bg-brand-panel p-8 text-brand-panel-text md:flex lg:m-4 lg:p-12">
          <img
            src={`${import.meta.env.BASE_URL}knowledge-layers.jpg`}
            alt=""
            className="pointer-events-none absolute inset-0 -z-10 size-full object-contain [mask-image:radial-gradient(ellipse_at_center,black_38%,transparent_74%)]"
          />
          <div className="flex items-center gap-3 text-xl font-semibold tracking-tight">
            <img src="/logo.svg" alt="" className="size-10" />
            RAGFlow
          </div>
          <p className="mt-40 max-w-lg break-words text-2xl font-medium leading-tight tracking-tight lg:text-4xl">
            {t('title')}
          </p>
        </aside>
        <section className="flex min-w-0 flex-col px-6 sm:px-8 lg:px-12">
          <header className="flex shrink-0 items-center justify-between gap-4 py-5 md:justify-end">
            <div className="flex min-w-0 items-center gap-2.5 font-semibold tracking-tight md:hidden">
              <img src="/logo.svg" alt="" className="size-9 shrink-0" />
              <span className="truncate">RAGFlow</span>
            </div>
            <LanguageSwitch />
          </header>
          <div className="mx-auto flex w-full max-w-[400px] flex-1 items-center pb-12 pt-8 md:py-12">
            <FlipCard3D isLoginPage={isLoginPage}>
              <LoginFormContent
                isLoginPage={isLoginPage}
                title={title}
                form={form}
                loading={loading}
                onCheck={onCheck}
                changeTitle={changeTitle}
                registerEnabled={registerEnabled}
                t={t}
              />
            </FlipCard3D>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Login;
