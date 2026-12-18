import { useState, useEffect } from 'react'
import { PassNote, PassDiagnosis } from '../../lib/types'
import { CAUSE_OPTIONS, SYMPTOM_OPTIONS } from '../../lib/types'
import { usePass } from '../../lib/contexts/PassContext'
import { useViamClients } from '../../lib/contexts/ViamClientContext'
import { getPassMetadataManager } from '../../lib/passMetadataManager'
import { useSinglePass } from '../../lib/contexts/SinglePassContext.tsx'

export const Diagnosis: React.FC = () => {
  const { fetchingNotes } = usePass()
  const { passNotes, passDiagnoses, setPassNotes, setPassDiagnoses } = usePass()
  const { pass } = useSinglePass()
  const passNotesData = passNotes.get(pass.pass_id) || []
  const passId = pass.pass_id
  const { partId } = usePass()
  const { viamClient, machineId } = useViamClients()
  const [noteInput, setNoteInput] = useState<string>('')
  const [diagnosisInput, setDiagnosisInput] = useState<{
    symptom?: string
    cause?: string
    jiraTicketUrl?: string
  }>({})
  const [jiraValidationError, setJiraValidationError] = useState<string>('')
  const [metadataSuccess, setMetadataSuccess] = useState<boolean>(false)
  const [savingMetadata, setSavingMetadata] = useState<boolean>(false)

  // Initialize note inputs from existing notes
  useEffect(() => {
    const existingNoteText =
      passNotesData.length > 0 ? passNotesData[0].note_text : ''
    setNoteInput(existingNoteText)
  }, [passNotes])

  // Initialize diagnosis inputs from existing diagnoses
  useEffect(() => {
    const existingDiagnosis = passDiagnoses.get(passId)
    if (existingDiagnosis) {
      const initialDiagnosis = {
        symptom: existingDiagnosis.symptom,
        cause: existingDiagnosis.cause,
      }
      setDiagnosisInput(initialDiagnosis)
    }
  }, [passDiagnoses])

  const handleDiagnosisChange = (
    field: 'symptom' | 'cause' | 'jiraTicketUrl',
    value: string
  ) => {
    setDiagnosisInput((prev) => ({
      ...prev,
      [field]: value,
    }))

    // Validate JIRA URL format
    if (field === 'jiraTicketUrl') {
      const trimmedValue = value.trim()
      if (trimmedValue === '') {
        // Empty is valid (field is optional)
        setJiraValidationError('')
      } else {
        // Validate URL format
        try {
          const url = new URL(trimmedValue)
          // Check if it's a Viam JIRA URL
          if (url.hostname !== 'viam.atlassian.net') {
            setJiraValidationError('JIRA URL must be from viam.atlassian.net')
          } else if (!url.pathname.startsWith('/browse/')) {
            setJiraValidationError(
              'JIRA URL must follow format: https://viam.atlassian.net/browse/PROJECT-123'
            )
          } else {
            // Valid JIRA URL
            setJiraValidationError('')
          }
        } catch {
          setJiraValidationError('Please enter a valid URL')
        }
      }
    }
  }

  const handleNoteChange = (value: string) => {
    setNoteInput(value)

    // Clear success state when editing
    setMetadataSuccess(false)
  }

  const savePassMetadata = async (passId: string, isFailedPass: boolean) => {
    if (!passId || !partId) return

    const noteText = noteInput.trim() || ''
    const diagnosisData = diagnosisInput || {}
    const { symptom, cause, jiraTicketUrl } = diagnosisData

    // Show saving indicator
    setSavingMetadata(true)

    try {
      const metadataManager = getPassMetadataManager(viamClient, machineId)

      // Save note
      await metadataManager.savePassNote(passId, noteText)

      // Save diagnosis only for failed passes
      if (isFailedPass) {
        await metadataManager.savePassDiagnosis(
          passId,
          symptom,
          cause,
          jiraTicketUrl
        )
      }

      // Update notes in state
      const newNote: PassNote = {
        pass_id: passId,
        note_text: noteText,
        created_at: new Date().toISOString(),
        created_by: 'summary-web-app',
      }
      setPassNotes((prevNotes) => {
        const newNotesMap = new Map(prevNotes)
        newNotesMap.set(passId, [newNote])
        return newNotesMap
      })

      // Update diagnoses in state (only for failed passes)
      if (isFailedPass) {
        setPassDiagnoses((prevDiagnoses) => {
          const newDiagnosesMap = new Map(prevDiagnoses)
          if (symptom || cause || jiraTicketUrl) {
            newDiagnosesMap.set(passId, {
              pass_id: passId,
              symptom: symptom as PassDiagnosis['symptom'],
              cause: cause as PassDiagnosis['cause'],
              jira_ticket_url: jiraTicketUrl,
              updated_at: new Date().toISOString(),
              updated_by: 'summary-web-app',
            })
          } else {
            newDiagnosesMap.delete(passId)
          }
          return newDiagnosesMap
        })
      }

      // Show success state
      setMetadataSuccess(true)

      // Clear success state after a delay
      setTimeout(() => {
        setMetadataSuccess(false)
      }, 2000)
    } catch (error) {
      console.error('Failed to save pass metadata:', error)
    } finally {
      setSavingMetadata(false)
    }
  }

  return (
    <div>
      <div className="flex flex-col gap-1.5 min-w-[50%] p-4 border border-line">
        <div className="text-sm font-medium text-fg mb-2">
          {!pass.success ? 'Diagnosis' : 'Notes'}
        </div>

        {fetchingNotes ? (
          <div className="flex items-center justify-center min-h-[80px]">
            <span className="inline-block w-5 h-5 border-2 border-accent/20 border-t-accent rounded-full animate-spin"></span>
            <span className="ml-2.5 text-fg-muted text-sm">Loading...</span>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {!pass.success && (
              <div className="flex gap-4">
                <div className="flex-1">
                  <label
                    htmlFor={`symptom-${passId}`}
                    className="eyebrow block mb-2"
                  >
                    Symptom
                  </label>
                  <select
                    id={`symptom-${passId}`}
                    value={diagnosisInput.symptom || ''}
                    onChange={(e) =>
                      handleDiagnosisChange('symptom', e.target.value)
                    }
                    className="field cursor-pointer"
                  >
                    <option value="">Select symptom...</option>
                    {SYMPTOM_OPTIONS.map((option: string) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex-1">
                  <label
                    htmlFor={`cause-${passId}`}
                    className="eyebrow block mb-2"
                  >
                    Cause
                  </label>
                  <select
                    id={`cause-${passId}`}
                    value={diagnosisInput.cause || ''}
                    onChange={(e) =>
                      handleDiagnosisChange('cause', e.target.value)
                    }
                    className="field cursor-pointer"
                  >
                    <option value="">Select cause...</option>
                    {CAUSE_OPTIONS.map((option: string) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {!pass.success && diagnosisInput.cause && (
              <div>
                <label
                  htmlFor={`jira-${passId}`}
                  className="eyebrow block mb-2"
                >
                  JIRA Ticket (e.g. https://viam.atlassian.net/browse/RSDK-1234)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id={`jira-${passId}`}
                    type="url"
                    value={diagnosisInput.jiraTicketUrl || ''}
                    onChange={(e) =>
                      handleDiagnosisChange('jiraTicketUrl', e.target.value)
                    }
                    placeholder="https://viam.atlassian.net/browse/RSDK-..."
                    className="field flex-1"
                  />
                  {diagnosisInput.jiraTicketUrl && !jiraValidationError && (
                    <a
                      href={diagnosisInput.jiraTicketUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 text-sm no-underline rounded-xs flex items-center transition-colors border border-line bg-panel text-fg hover:border-accent hover:text-accent"
                      title="Open JIRA ticket"
                    >
                      🔗
                    </a>
                  )}
                </div>
                {jiraValidationError && (
                  <div className="text-xs text-danger mt-1">
                    {jiraValidationError}
                  </div>
                )}
              </div>
            )}

            <div>
              {!pass.success && (
                <label
                  htmlFor={`pass-notes-${passId}`}
                  className="eyebrow block mb-2"
                >
                  Notes
                </label>
              )}
              <textarea
                id={`pass-notes-${passId}`}
                value={noteInput || ''}
                onChange={(e) => handleNoteChange(e.target.value)}
                placeholder="Add a note for this pass..."
                className="field min-h-[72px] resize-y leading-normal"
                aria-label={`Notes for pass ${passId}`}
              />
            </div>

            <div className="flex justify-end">
              {(() => {
                const noteText = noteInput || ''
                const existingNoteText =
                  passNotesData.length > 0 ? passNotesData[0].note_text : ''
                const noteChanged = noteText.trim() !== existingNoteText.trim()
                const diagnosisChanged =
                  !pass.success &&
                  ((passDiagnoses.get(passId)?.symptom || '') !==
                    (diagnosisInput.symptom || '') ||
                    (passDiagnoses.get(passId)?.cause || '') !==
                      (diagnosisInput.cause || '') ||
                    (passDiagnoses.get(passId)?.jira_ticket_url || '') !==
                      (diagnosisInput.jiraTicketUrl || ''))
                const hasChanges = noteChanged || diagnosisChanged
                const isDisabled =
                  savingMetadata ||
                  metadataSuccess ||
                  jiraValidationError !== '' ||
                  !hasChanges

                return (
                  <button
                    type="button"
                    onClick={() => savePassMetadata(passId, !pass.success)}
                    disabled={isDisabled}
                    className={`px-3 py-1.5 text-xs font-medium border rounded-xs transition-colors duration-200 flex items-center gap-1.5 ${
                      metadataSuccess
                        ? 'border-success/30 bg-success/10 text-success cursor-not-allowed'
                        : isDisabled
                          ? 'border-line bg-panel text-fg-subtle cursor-not-allowed'
                          : 'border-accent bg-accent text-on-accent hover:bg-accent-hover cursor-pointer'
                    }`}
                  >
                    {savingMetadata ? (
                      <>
                        <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                        Saving...
                      </>
                    ) : metadataSuccess ? (
                      '✓ Saved'
                    ) : (
                      'Save'
                    )}
                  </button>
                )
              })()}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
