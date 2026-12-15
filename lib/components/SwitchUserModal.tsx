import React, { Dispatch, SetStateAction, useState } from 'react'
import { useAioha } from '@aioha/providers/react'
import { CloseIcon, EditIcon, PlusIcon } from './Icons.js'
import { RightAngledArrow, RmRowIcon } from './TableUtils.js'
import { Badge } from './login/ProviderSelection.js'
import { useMessages } from '../i18n.js'
import { ProviderInfo } from './ProviderInfo.js'

export interface SwitchUserModalProps {
  onClose: Dispatch<SetStateAction<boolean>>
  onSelect: (user: string) => any
  onAddAcc: () => any
}

export const SwitchUserModal = ({ onClose, onSelect, onAddAcc }: SwitchUserModalProps) => {
  const { aioha, user, provider, otherUsers } = useAioha()
  const m = useMessages()
  const [editing, setEditing] = useState(false)
  const onClickUser = (selected: string) => {
    if (editing) {
      selected === user ? aioha.logout() : aioha.removeOtherLogin(selected)
    } else {
      onSelect(selected)
    }
  }
  return (
    <>
      <div className="sticky top-0 z-10 flex items-center justify-between p-4 md:p-5 border-b rounded-t bg-white dark:bg-gray-700 dark:border-gray-600">
        <h3 id="aioha-modal-title" className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white">{m.t('user.switch')}</h3>
        <button
          type="button"
          className="text-gray-500 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm h-10 w-10 ms-auto inline-flex justify-center items-center dark:text-gray-300 dark:hover:bg-gray-600 dark:hover:text-white cursor-pointer"
          onClick={() => onClose(false)}
          aria-label={m.t('modal.close')}
        >
          <CloseIcon srDesc={m.t('modal.close')} />
        </button>
      </div>
      <div className="w-full overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-600">
          <tbody className="bg-white divide-y divide-gray-200 dark:bg-gray-700 dark:divide-gray-600">
            {user && (
              <tr
                key={user}
                className="hover:bg-gray-50 dark:hover:bg-gray-600 cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={editing ? m.t('user.removeConfirm', { user }) : m.t('user.switchTo', { user })}
                onClick={() => onClickUser(user!)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onClickUser(user!)
                  }
                }}
              >
                <td className="px-5 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900 dark:text-gray-100">{user}</div>
                </td>
                <td className="px-3 py-4 whitespace-nowrap">
                  <Badge>{!!provider ? ProviderInfo[provider].name : ''}</Badge>
                </td>
                {editing ? <RmRowIcon w={12} srDesc={m.t('user.removeAccount')} /> : <RightAngledArrow w={12} />}
              </tr>
            )}
            {Object.keys(otherUsers).map((u, i) => (
              <tr
                key={i}
                className="hover:bg-gray-50 dark:hover:bg-gray-600 cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={editing ? m.t('user.removeConfirm', { user: u }) : m.t('user.switchTo', { user: u })}
                onClick={() => onClickUser(u!)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onClickUser(u!)
                  }
                }}
              >
                <td className="px-5 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900 dark:text-gray-100">{u}</div>
                </td>
                <td className="px-3 py-4 whitespace-nowrap">
                  <Badge>{ProviderInfo[otherUsers[u]].name}</Badge>
                </td>
                {editing ? <RmRowIcon w={12} srDesc={m.t('user.removeAccount')} /> : <RightAngledArrow w={12} />}
              </tr>
            ))}
          </tbody>
        </table>
        {editing ? (
          <div className="flex gap-2 my-5 mx-auto justify-center">
            <button
              type="button"
              className="flex gap-1 items-center justify-center text-gray-900 bg-white border border-gray-300 focus:outline-none hover:bg-gray-100 font-medium rounded-lg text-sm px-4 py-2.5 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-800 enabled:hover:cursor-pointer disabled:hover:cursor-not-allowed"
              onClick={() => setEditing(false)}
            >
              {m.t('action.done')}
            </button>
          </div>
        ) : (
          <div className="flex gap-2 my-5 mx-auto justify-center">
            <button
              type="button"
              className="flex gap-1 items-center justify-center text-gray-900 bg-white border border-gray-300 focus:outline-none hover:bg-gray-100 font-medium rounded-lg text-sm ps-3.5 pe-4 py-2.5 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-800 enabled:hover:cursor-pointer disabled:hover:cursor-not-allowed"
              onClick={() => setEditing(true)}
            >
              <EditIcon />
              {m.t('action.edit')}
            </button>
            <button
              type="button"
              className="flex gap-1 items-center justify-center text-gray-900 bg-white border border-gray-300 focus:outline-none hover:bg-gray-100 font-medium rounded-lg text-sm ps-3 pe-4 py-2.5 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-800 enabled:hover:cursor-pointer disabled:hover:cursor-not-allowed"
              onClick={onAddAcc}
            >
              <PlusIcon />
              {m.t('user.addAccountBtn')}
            </button>
          </div>
        )}
      </div>
    </>
  )
}
