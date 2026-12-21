import { Form, Input, Link, Modal, Select, Switch } from "@arco-design/web-react"
import { useStore } from "@nanostores/react"
import { useState } from "react"

import { updateFeed } from "@/apis"
import { polyglotState } from "@/hooks/useLanguage"
import { authState } from "@/store/authState"
import { categoriesState, setFeedsData } from "@/store/dataState"
import { setFeedNotificationEnabled } from "@/store/feedNotificationsState"
import {
  areNotificationsSupported,
  requestNotificationPermission,
} from "@/utils/browser-notifications"
import { Message, Notification } from "@/utils/feedback"
import { includesIgnoreCase } from "@/utils/filter"

const EditFeedModal = ({
  visible,
  setVisible,
  feedForm,
  selectedFeed,
  onSuccess,
  useNotification = false,
}) => {
  const { polyglot } = useStore(polyglotState)
  const auth = useStore(authState)
  const categories = useStore(categoriesState)
  const [saving, setSaving] = useState(false)

  const feedId = selectedFeed?.id || selectedFeed?.key
  const canNotify = areNotificationsSupported()
  const minifluxEditUrl = `${auth.server}/feed/${feedId}/edit`

  const showError = (message) => {
    if (useNotification) {
      Notification.error({ title: message })
    } else {
      Message.error(message)
    }
  }

  // Asked for right away: browsers only show the prompt after a user action.
  const handleNotifyChange = async (checked) => {
    if (checked && !(await requestNotificationPermission())) {
      feedForm.setFieldValue("notify", false)
      showError(polyglot.t("notifications.permission_denied"))
    }
  }

  const editFeed = async (newDetails, notify) => {
    try {
      const data = await updateFeed(feedId, newDetails)
      setFeedsData((feeds) =>
        feeds.map((feed) => (feed.id === feedId ? { ...feed, ...data } : feed)),
      )

      setFeedNotificationEnabled(feedId, !!notify)

      const successMessage = polyglot.t("feed_table.update_feed_success")

      if (useNotification) {
        Notification.success({ title: successMessage })
      } else {
        Message.success(successMessage)
      }

      setVisible(false)
      feedForm.resetFields()

      if (onSuccess) {
        onSuccess(data)
      }
    } catch (error) {
      console.error("Failed to update feed:", error)

      showError(polyglot.t("feed_table.update_feed_error"))
    }
  }

  const handleCancel = () => {
    setVisible(false)
    feedForm.resetFields()
  }

  const handleSubmit = async (values) => {
    setSaving(true)
    try {
      await submitFeed(values)
    } finally {
      setSaving(false)
    }
  }

  const submitFeed = async (values) => {
    const newDetails = {
      categoryId: values.categoryId,
      title: values.title,
      siteUrl: values.siteUrl?.trim(),
      feedUrl: values.feedUrl?.trim(),
      hidden: values.hidden,
      disabled: values.disabled,
      isFullText: values.crawler,
    }

    if (newDetails.feedUrl) {
      await editFeed(newDetails, values.notify)
    } else {
      showError(polyglot.t("feed_table.modal_edit_feed_submit_error"))
    }
  }

  if (!selectedFeed) {
    return null
  }

  return (
    <Modal
      unmountOnExit
      className="app-modal app-modal-sm"
      confirmLoading={saving}
      title={polyglot.t("feed_table.modal_edit_feed_title")}
      visible={visible}
      onCancel={handleCancel}
      onOk={feedForm.submit}
    >
      <Form form={feedForm} layout="vertical" onSubmit={handleSubmit}>
        <Form.Item
          field="categoryId"
          label={polyglot.t("feed_table.modal_edit_feed_category_label")}
          rules={[{ required: true }]}
        >
          <Select
            showSearch
            placeholder={polyglot.t("main.add_feed_modal_category_placeholder")}
            filterOption={(inputValue, option) =>
              includesIgnoreCase(option.props.children, inputValue)
            }
          >
            {categories.map((category) => (
              <Select.Option key={category.id} value={category.id}>
                {category.title}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item
          field="title"
          label={polyglot.t("feed_table.modal_edit_feed_title_label")}
          rules={[{ required: true }]}
        >
          <Input placeholder={polyglot.t("feed_table.modal_edit_feed_title_placeholder")} />
        </Form.Item>

        <Form.Item
          field="siteUrl"
          label={polyglot.t("feed_table.modal_edit_feed_site_url_label")}
          rules={[{ required: true }]}
        >
          <Input placeholder={polyglot.t("feed_table.modal_edit_feed_site_url_placeholder")} />
        </Form.Item>

        <Form.Item
          field="feedUrl"
          label={polyglot.t("feed_table.modal_edit_feed_feed_url_label")}
          rules={[{ required: true }]}
        >
          <Input placeholder={polyglot.t("feed_table.modal_edit_feed_feed_url_placeholder")} />
        </Form.Item>

        <Form.Item
          field="hidden"
          initialValue={selectedFeed.hidden || selectedFeed.hide_globally}
          label={polyglot.t("feed_table.modal_edit_feed_hidden_label")}
          rules={[{ type: "boolean" }]}
          triggerPropName="checked"
        >
          <Switch />
        </Form.Item>

        <Form.Item
          field="disabled"
          initialValue={selectedFeed.disabled}
          label={polyglot.t("feed_table.modal_edit_feed_disabled_label")}
          rules={[{ type: "boolean" }]}
          triggerPropName="checked"
        >
          <Switch />
        </Form.Item>

        <Form.Item
          field="crawler"
          label={polyglot.t("feed_table.modal_edit_feed_crawler_label")}
          rules={[{ type: "boolean" }]}
          tooltip={<div>{polyglot.t("feed_table.modal_edit_feed_crawler_tooltip")}</div>}
          triggerPropName="checked"
        >
          <Switch />
        </Form.Item>

        <Form.Item
          field="notify"
          label={polyglot.t("notifications.feed_label")}
          rules={[{ type: "boolean" }]}
          triggerPropName="checked"
          tooltip={
            <div>
              {polyglot.t(canNotify ? "notifications.feed_tooltip" : "notifications.unsupported")}
            </div>
          }
        >
          <Switch disabled={!canNotify} onChange={handleNotifyChange} />
        </Form.Item>
      </Form>
      <Link className="app-modal-footnote" href={minifluxEditUrl} target="_blank">
        {polyglot.t("feed_table.modal_edit_feed_miniflux_link")}
      </Link>
    </Modal>
  )
}

export default EditFeedModal
