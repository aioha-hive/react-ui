import React, { ReactNode } from 'react'
import { Providers } from '@aioha/aioha'
import { useAioha } from '@aioha/providers/react'
import { ProviderInfo } from '../ProviderInfo.js'
import { CloseIcon, EyeIcon } from '../Icons.js'
import { useMessages } from '../../i18n.js'

type ProviderCb = (provider: Providers) => any
export type Arrangement = 'list' | 'grid'

export const Badge = ({ children, className = '' }: { children?: ReactNode; className?: string }) => {
  return (
    <span
      className={`inline-flex items-center justify-center px-2 py-0.5 text-xs font-medium text-gray-600 bg-gray-200 rounded-md dark:bg-gray-800 dark:text-gray-200 ${className}`}
    >
      {children}
    </span>
  )
}

const ProviderIcon = ({ provider, size = 'sm' }: { provider: Providers; size?: 'sm' | 'lg' }) => {
  const { icon, iconDark } = ProviderInfo[provider]
  const iconClass = size === 'sm' ? 'h-5 w-5' : 'h-8 w-8'
  if (provider === Providers.ViewOnly) return <EyeIcon size={size === 'sm' ? 5 : 8} />
  return !!iconDark ? (
    <>
      <svg aria-hidden="true" className={`${iconClass} block dark:hidden`}>
        <image href={icon} className={iconClass} />
      </svg>
      <svg aria-hidden="true" className={`${iconClass} hidden dark:block`}>
        <image href={iconDark} className={iconClass} />
      </svg>
    </>
  ) : (
    <svg aria-hidden="true" className={iconClass}>
      <image href={icon} className={iconClass} />
    </svg>
  )
}

const ProviderBtn = ({ provider, forceShow, onClick }: { provider: Providers; forceShow: boolean; onClick: ProviderCb }) => {
  const { aioha } = useAioha()
  const m = useMessages()
  const name =
    provider === Providers.ViewOnly
      ? m.t('wallet.provider.viewOnly')
      : provider === Providers.Custom
        ? m.t('wallet.provider.other')
        : ProviderInfo[provider].name
  const badge =
    provider === Providers.Keychain
      ? m.t('wallet.badge.popular')
      : provider === Providers.MetaMaskSnap
        ? m.t('wallet.badge.snap')
        : ProviderInfo[provider].loginBadge
  return aioha.isProviderEnabled(provider) || (forceShow && aioha.isProviderRegistered(provider)) ? (
    <li>
      <button
        type="button"
        className="flex items-center gap-3 w-full p-3 text-sm font-medium text-gray-900 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 hover:shadow-sm hover:cursor-pointer dark:border-gray-500/60 dark:bg-gray-600 dark:hover:bg-gray-500 dark:text-white"
        onClick={() => onClick(provider)}
      >
        <span className="flex h-10 w-10 flex-none items-center justify-center rounded-lg border border-gray-200 bg-white dark:border-gray-500/60 dark:bg-gray-700">
          <ProviderIcon provider={provider} />
        </span>
        <span className="min-w-0 flex-1 text-start break-words">{name}</span>
        {badge ? <Badge className="flex-none">{badge}</Badge> : null}
      </button>
    </li>
  ) : null
}

const ProviderBtnGrid = ({ provider, forceShow, onClick }: { provider: Providers; forceShow: boolean; onClick: ProviderCb }) => {
  const { aioha } = useAioha()
  const m = useMessages()
  const name =
    provider === Providers.ViewOnly
      ? m.t('wallet.provider.viewOnly')
      : provider === Providers.Custom
        ? m.t('wallet.provider.other')
        : ProviderInfo[provider].name
  const badge =
    provider === Providers.Keychain
      ? m.t('wallet.badge.popular')
      : provider === Providers.MetaMaskSnap
        ? m.t('wallet.badge.snap')
        : ProviderInfo[provider].loginBadge
  return aioha.isProviderEnabled(provider) || (forceShow && aioha.isProviderRegistered(provider)) ? (
    <button
      type="button"
      className="flex flex-col items-center justify-center gap-3 w-full min-h-32 p-4 text-sm font-medium text-gray-900 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 hover:shadow-sm hover:cursor-pointer dark:border-gray-500/60 dark:bg-gray-600 dark:hover:bg-gray-500 dark:text-white"
      onClick={() => onClick(provider)}
    >
      <span className="flex h-14 w-14 flex-none items-center justify-center rounded-xl border border-gray-200 bg-white dark:border-gray-500/60 dark:bg-gray-700">
        <ProviderIcon provider={provider} size="lg" />
      </span>
      <span className="text-center text-sm font-medium leading-snug break-words">{name}</span>
      {badge ? <Badge>{badge}</Badge> : null}
    </button>
  ) : null
}

const ProvidersSeq: Providers[] = [
  Providers.Keychain,
  Providers.PeakVault,
  Providers.MetaMaskSnap,
  Providers.HiveAuth,
  Providers.HiveSigner,
  Providers.Ledger,
  Providers.ViewOnly
] // in this particular order

export const ProviderSelection = ({
  helpUrl,
  forceShow,
  onSelected,
  arrangement,
  onCancel
}: {
  helpUrl?: string
  forceShow: Providers[]
  onSelected: ProviderCb
  arrangement: Arrangement
  onCancel?: () => any
}) => {
  const m = useMessages()
  return (
    <>
      <p className="text-sm font-normal text-gray-500 dark:text-gray-300">
        {m.t('wallet.connectInstruction')}
      </p>
      {arrangement === 'list' ? (
        <ul className="mt-4 mb-2 space-y-3">
          {ProvidersSeq.map((p, i) => (
            <ProviderBtn key={i} provider={p} forceShow={forceShow.includes(p)} onClick={onSelected} />
          ))}
        </ul>
      ) : (
        <div className="aioha-provider-grid grid grid-cols-2 md:grid-cols-3 gap-4 mt-4 mb-2">
          {ProvidersSeq.map((p, i) => (
            <ProviderBtnGrid key={i} provider={p} forceShow={forceShow.includes(p)} onClick={onSelected} />
          ))}
        </div>
      )}
      {helpUrl ? (
        <a
          href={helpUrl}
          target="_blank"
          className="inline-flex items-center mt-2 text-xs font-normal text-gray-500 hover:underline dark:text-gray-300"
        >
          <svg className="w-3 h-3 me-2" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 20">
            <path
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M7.529 7.988a2.502 2.502 0 0 1 5 .191A2.441 2.441 0 0 1 10 10.582V12m-.01 3.008H10M19 10a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
            />
          </svg>
          {m.t('wallet.helpLink')}
        </a>
      ) : null}
      {typeof onCancel === 'function' ? (
        <button
          type="button"
          className="flex gap-2 items-center justify-center my-3 mx-auto text-gray-900 bg-white border border-gray-300 focus:outline-none hover:bg-gray-100 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-800 enabled:hover:cursor-pointer disabled:hover:cursor-not-allowed"
          onClick={onCancel}
        >
          <CloseIcon srDesc={m.t('action.cancel')} />
          {m.t('action.cancel')}
        </button>
      ) : null}
    </>
  )
}
