import React, { useEffect, useState } from 'react'
import { useAioha } from '@aioha/providers/react'
import { LoginModal, LoginModalProps } from './LoginModal.js'
import { UserModal, UserModalProps } from './UserModal.js'
import { SwitchUserModal } from './SwitchUserModal.js'
import { defaultMessages, MessagesProvider, useMessages, type Messages } from '../i18n.js'
import { colorSchemeClass, type ColorScheme } from '../color-scheme.js'

interface ModalProps extends LoginModalProps, Omit<UserModalProps, 'onSwitchUser'> {
  displayed?: boolean
  language?: string
  dir?: 'ltr' | 'rtl' | 'auto'
  messages?: Messages
  colorScheme?: ColorScheme
}

const AiohaModalInner = ({
  displayed = false,
  dir = 'auto',
  loginTitle,
  loginHelpUrl,
  loginOptions,
  discOptions,
  forceShowProviders = [],
  arrangement = 'list',
  imageServer,
  explorerUrl,
  colorScheme,
  onLogin,
  onClose
}: ModalProps) => {
  const { aioha, user, otherUsers } = useAioha()
  const m = useMessages()
  const isInactive = Object.keys(otherUsers).length > 0 && !aioha.isLoggedIn()
  const [switchingUser, setSwitchingUser] = useState<boolean>(isInactive)
  const [addingAcc, setAddingAcc] = useState<boolean>(false)
  const [viewDirection, setViewDirection] = useState<'forward' | 'back'>('forward')
  const [visible, setVisible] = useState(displayed)

  useEffect(() => {
    if (displayed) {
      setVisible(true)
      return
    }
    if (!visible) return
    const timeout = window.setTimeout(
      () => setVisible(false),
      typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 100
    )
    return () => window.clearTimeout(timeout)
  }, [displayed, visible])

  if (!displayed && !visible) return <></>
  const closing = !displayed
  const schemeClass = colorSchemeClass(colorScheme)
  const loggedIn = aioha.isLoggedIn() || Object.keys(otherUsers).length > 0
  const viewKey = !loggedIn ? 'login' : switchingUser ? (addingAcc ? 'add-account' : 'switch-user') : 'user'
  const resolvedDir: 'ltr' | 'rtl' =
    dir === 'auto' ? (typeof document !== 'undefined' && document.dir === 'rtl' ? 'rtl' : m.getDir()) : dir
  return (
    <div
      id="aioha-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="aioha-modal-title"
      dir={resolvedDir}
      data-color-scheme={colorScheme && colorScheme !== 'default' ? colorScheme : undefined}
      className={`${schemeClass ? `${schemeClass} ` : ''}aioha-modal-overlay overflow-y-auto overflow-x-hidden fixed inset-0 z-50 flex justify-center items-center w-full h-dvh bg-black/50 backdrop-blur-sm ${
        closing ? 'is-closing' : ''
      }`}
      onMouseDown={() => onClose(false)}
      onKeyDown={(e) => { if (e.key === 'Escape') onClose(false) }}
    >
      <div className="relative w-full p-4 max-w-md md:has-[.aioha-provider-grid]:max-w-xl">
        <div
          className={`aioha-modal-panel relative w-full min-w-0 max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain rounded-2xl bg-white shadow-xl ring-1 ring-black/5 dark:bg-gray-700 dark:ring-white/10 ${
            closing ? 'is-closing' : ''
          }`}
          onMouseDown={(e) => e.stopPropagation()}
        >
          <div key={viewKey} className={`aioha-view ${viewDirection === 'back' ? 'is-back' : ''}`}>
            {loggedIn ? (
              switchingUser ? (
                !addingAcc ? (
                  <SwitchUserModal
                    onClose={onClose}
                    onSelect={(newUser: string) => {
                      if (newUser !== user) aioha.switchUser(newUser)
                      setViewDirection('back')
                      setSwitchingUser(false)
                    }}
                    onAddAcc={() => {
                      setViewDirection('forward')
                      setAddingAcc(true)
                    }}
                  />
                ) : (
                  <LoginModal
                    loginTitle={m.t('user.addAccount')}
                    loginHelpUrl={loginHelpUrl}
                    loginOptions={loginOptions}
                    discOptions={discOptions}
                    arrangement={arrangement}
                    forceShowProviders={forceShowProviders}
                    onLogin={(r) => {
                      setViewDirection('forward')
                      setAddingAcc(false)
                      setSwitchingUser(false)
                      if (typeof onLogin === 'function') onLogin(r)
                    }}
                    onClose={onClose}
                    onCancel={() => {
                      setViewDirection('back')
                      setAddingAcc(false)
                    }}
                  />
                )
              ) : (
                <UserModal
                  imageServer={imageServer}
                  explorerUrl={explorerUrl}
                  onClose={onClose}
                  onSwitchUser={() => {
                    setViewDirection('forward')
                    setSwitchingUser(true)
                  }}
                />
              )
            ) : (
              <LoginModal
                loginTitle={loginTitle}
                loginHelpUrl={loginHelpUrl}
                loginOptions={loginOptions}
                discOptions={discOptions}
                arrangement={arrangement}
                forceShowProviders={forceShowProviders}
                onLogin={(r) => {
                  setViewDirection('forward')
                  setSwitchingUser(false)
                  if (typeof onLogin === 'function') onLogin(r)
                }}
                onClose={onClose}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export const AiohaModal = (props: ModalProps) => {
  const { language = 'en', messages, ...rest } = props
  useEffect(() => {
    ;(messages ?? defaultMessages).setLocale(language)
  }, [language, messages])
  return (
    <MessagesProvider messages={messages}>
      <AiohaModalInner {...rest} />
    </MessagesProvider>
  )
}
