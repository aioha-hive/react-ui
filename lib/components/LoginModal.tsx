import React, { Dispatch, SetStateAction, useEffect, useState } from 'react'
import { Providers } from '@aioha/aioha'
import { Arrangement, ProviderSelection } from './login/ProviderSelection.js'
import { UsernameInput } from './login/UsernameInput.js'
import { DiscoverOptions, LoginOptions, LoginResult } from '@aioha/aioha/build/types.js'
import { useAioha } from '@aioha/providers/react'
import { HiveAuthQR } from './login/HiveAuthQR.js'
import { ErrorAlert } from './login/ErrorAlert.js'
import { CloseIcon } from './Icons.js'
import { ProviderInfo } from './ProviderInfo.js'
import { AccountDiscovery } from './login/AccountDiscovery.js'
import { useMessages } from '../i18n.js'

export interface LoginModalProps {
  loginTitle?: string
  loginHelpUrl?: string
  loginOptions: LoginOptions
  discOptions?: DiscoverOptions
  arrangement?: Arrangement
  forceShowProviders?: Providers[]
  onLogin?: (result: LoginResult) => any
  onCancel?: () => any
  onClose: Dispatch<SetStateAction<boolean>>
}

export const LoginModal = ({
  loginTitle,
  loginHelpUrl,
  loginOptions,
  discOptions,
  arrangement = 'list',
  forceShowProviders = [],
  onCancel,
  onClose,
  onLogin
}: LoginModalProps) => {
  const { aioha } = useAioha()
  const m = useMessages()
  const [page, setPage] = useState(0)
  const [pageDirection, setPageDirection] = useState<'forward' | 'back' | 'none'>('forward')
  const [chosenProvider, setProvider] = useState<Providers>()
  const [error, setError] = useState('')
  const [hiveAuthPl, setHiveAuthPl] = useState<{ payload: string; cancel: () => void }>()
  useEffect(() => {
    const handler = (payload: string, _: any, cancel: () => void) => {
      setError('')
      setHiveAuthPl({ payload, cancel })
      setPageDirection('forward')
      setPage(2)
    }
    aioha.on('hiveauth_login_request', handler)
    return () => {
      aioha.off('hiveauth_login_request', handler)
    }
  })
  const login = async (provider: Providers, username: string, options: LoginOptions) => {
    const loginResult = await aioha.login(provider, username, {
      ...options,
      hiveauth: {
        cbWait: () => {}
      }
    })
    if (!loginResult.success) {
      setError(loginResult.error)
      if (provider !== Providers.HiveSigner) {
        setPageDirection('none')
        setPage(1)
      }
    } else {
      if (typeof onLogin === 'function') onLogin(loginResult)
      onClose(false)
    }
    return loginResult
  }
  const viewClass = pageDirection === 'none' ? '' : `aioha-view ${pageDirection === 'back' ? 'is-back' : ''}`
  return (
    <>
      <div className="sticky top-0 z-10 flex items-center justify-between p-4 md:p-5 border-b rounded-t bg-white dark:bg-gray-700 dark:border-gray-600">
        <h3 id="aioha-modal-title" className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white">{loginTitle ?? m.t('wallet.connect')}</h3>
        <button
          type="button"
          className="text-gray-500 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm h-10 w-10 ms-auto inline-flex justify-center items-center dark:text-gray-300 dark:hover:bg-gray-600 dark:hover:text-white cursor-pointer"
          onClick={() => onClose(false)}
          aria-label={m.t('modal.close')}
        >
          <CloseIcon srDesc={m.t('modal.close')} />
        </button>
      </div>
      <div className="p-4 md:p-5">
        {!!error && <ErrorAlert error={error} />}
        <div key={page} className={viewClass}>
          {page === 0 ? (
            <ProviderSelection
              helpUrl={loginHelpUrl}
              forceShow={forceShowProviders}
              arrangement={arrangement}
              onCancel={onCancel}
              onSelected={async (provider) => {
                if (!aioha.isProviderEnabled(provider)) {
                  if (ProviderInfo[provider].url) window.open(ProviderInfo[provider].url, '_blank', 'noopener,noreferrer')
                  return
                }
                setProvider(provider)
                if (provider === Providers.HiveSigner) {
                  await login(provider, '', {})
                } else if (ProviderInfo[provider].discovery) {
                  setError('')
                  setPageDirection('forward')
                  setPage(3)
                } else {
                  setError('')
                  setPageDirection('forward')
                  setPage(1)
                }
              }}
            />
          ) : page === 1 ? (
            <UsernameInput
              onPrevious={() => {
                setError('')
                setPageDirection('back')
                setPage(0)
              }}
              onNext={(username) => login(chosenProvider!, username, loginOptions)}
            />
          ) : page === 2 ? (
            <HiveAuthQR payload={hiveAuthPl!.payload} cancel={hiveAuthPl!.cancel} />
          ) : page === 3 ? (
            <AccountDiscovery
              provider={chosenProvider!}
              onPrevious={() => {
                setPageDirection('back')
                setPage(0)
              }}
              onNext={(username, info) => login(chosenProvider!, username, { ...loginOptions, paths: info.map((v) => v.path) })}
              options={discOptions}
            />
          ) : null}
        </div>
      </div>
    </>
  )
}
