import "./DailyBible.css";

import { Accordion, AccordionDetails, AccordionSummary, Alert, Button, MenuItem, Paper, Select, Typography } from "@mui/material";
import { BibleTextView, BibleVersionPicker } from "@youversion/platform-react-ui";
import React, { useEffect, useMemo, useState } from "react";

import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { getDefaultProgram, getPassage, getProgramStorageKey, PROGRAMS } from "../../bible/program";
import { localizeReference } from "../../bible/mapper";
import { toYouVersionRequests } from "../../api/createRequest";
import { useTranslation } from "react-i18next";
import { useVersion } from "@youversion/platform-react-hooks";

const DEFAULT_VERSION_ID = 126;
const VERSION_STORAGE_KEY = "scriptum-deus:bible-version";

const getInitialVersionId = () => {
  const savedVersionId = Number(window.localStorage.getItem(VERSION_STORAGE_KEY));

  return savedVersionId || DEFAULT_VERSION_ID;
};

const DailyBibleContent = () => {
  const { i18n, t } = useTranslation();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedProgram, setSelectedProgram] = useState(() => {
    const savedProgram = window.localStorage.getItem(getProgramStorageKey());
    return Object.values(PROGRAMS).includes(savedProgram) ? savedProgram : getDefaultProgram();
  });
  const [versionId, setVersionId] = useState(getInitialVersionId);
  const { version } = useVersion(versionId);

  const [expanded, setExpanded] = useState({
    oldTestament: false,
    newTestament: false,
  });

  // Keeps text mounted after first opening.
  const [loaded, setLoaded] = useState({
    oldTestament: false,
    newTestament: false,
  });

  useEffect(() => {
    window.localStorage.setItem(VERSION_STORAGE_KEY, String(versionId));
  }, [versionId]);

  useEffect(() => {
    window.localStorage.setItem(getProgramStorageKey(selectedDate), selectedProgram);
  }, [selectedDate, selectedProgram]);

  const { result, oldTestament, newTestament } = useMemo(() => {
    const result = getPassage(selectedDate, i18n.resolvedLanguage, selectedProgram);
    const [oldTestament, newTestament] = toYouVersionRequests(result.forToday);

    return {
      result,
      oldTestament,
      newTestament,
    };
  }, [i18n.resolvedLanguage, selectedDate, selectedProgram]);

  const handleDateChange = (date) => {
    if (!date || Number.isNaN(date.getTime())) {
      return;
    }

    setSelectedDate(date);
    const savedProgram = window.localStorage.getItem(getProgramStorageKey(date));
    setSelectedProgram(Object.values(PROGRAMS).includes(savedProgram) ? savedProgram : getDefaultProgram(date));

    setExpanded({
      oldTestament: false,
      newTestament: false,
    });

    setLoaded({
      oldTestament: false,
      newTestament: false,
    });
  };

  const handleVersionChange = (nextVersionId) => {
    setVersionId(nextVersionId);
  };

  const handleAccordionChange = (testament) => (_, isExpanded) => {
    setExpanded((current) => ({
      ...current,
      [testament]: isExpanded,
    }));

    if (isExpanded) {
      setLoaded((current) => ({
        ...current,
        [testament]: true,
      }));
    }
  };

  return (
    <main className="daily-bible-page">
      <Paper className="daily-bible-card" elevation={0}>
        <header className="daily-bible-header">
          <div className="daily-bible-header__content">
            <Typography className="daily-bible-date">{result.date}</Typography>

            <Typography className="daily-bible-reference">{localizeReference(result.forToday, t)}</Typography>
          </div>

          <div className="daily-bible-controls">
            <div className="daily-bible-version-picker">
              <Typography className="daily-bible-control-label">{t("dailyBible.program.label")}</Typography>
              <Select
                className="daily-bible-version-trigger"
                value={selectedProgram}
                onChange={(event) => setSelectedProgram(event.target.value)}
                inputProps={{ "aria-label": t("dailyBible.program.label") }}
                size="small"
              >
                <MenuItem value={PROGRAMS.LEGACY}>{t("dailyBible.program.options.legacy")}</MenuItem>
                <MenuItem value={PROGRAMS.BALANCED}>{t("dailyBible.program.options.balanced")}</MenuItem>
              </Select>
            </div>

            <div className="daily-bible-version-picker">
              <Typography className="daily-bible-control-label">{t("dailyBible.controls.version")}</Typography>

              <BibleVersionPicker.Root versionId={versionId} onVersionChange={handleVersionChange} background="light" side="bottom">
                <BibleVersionPicker.Trigger asChild>
                  <Button
                    className="daily-bible-version-trigger"
                    variant="outlined"
                    aria-label={t("dailyBible.controls.chooseVersion")}
                  >
                    {version?.localized_abbreviation || version?.abbreviation || t("dailyBible.controls.chooseVersionFallback")}
                  </Button>
                </BibleVersionPicker.Trigger>

                <BibleVersionPicker.Content />
              </BibleVersionPicker.Root>
            </div>

            <div className="daily-bible-picker">
              <DatePicker
                label={t("dailyBible.controls.chooseDate")}
                value={selectedDate}
                onChange={handleDateChange}
                format="dd/MM/yyyy"
                slotProps={{
                  textField: {
                    fullWidth: true,
                    margin: "none",
                  },
                }}
              />
            </div>
          </div>
        </header>

        <Accordion elevation={0} expanded={expanded.oldTestament} onChange={handleAccordionChange("oldTestament")}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography className="daily-bible-section-title">
              {t("dailyBible.sections.oldTestament")}
              <span>{oldTestament?.reference}</span>
            </Typography>
          </AccordionSummary>

          <AccordionDetails>
            <div className="daily-bible-passages">
              {loaded.oldTestament &&
                oldTestament?.passages.map(({ passageId, chapter }) => (
                  <div className="daily-bible-passage" key={`${passageId}-${versionId}`}>
                    <Typography component="div" className="daily-bible-chapter-title">
                      {t("dailyBible.sections.chapter", { chapter })}
                    </Typography>
                    <BibleTextView
                      reference={passageId}
                      versionId={versionId}
                      fontFamily="serif"
                      fontSize={19}
                      lineHeight={1.8}
                      showVerseNumbers
                      renderNotes
                    />
                  </div>
                ))}
            </div>
          </AccordionDetails>
        </Accordion>

        <Accordion elevation={0} expanded={expanded.newTestament} onChange={handleAccordionChange("newTestament")}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography className="daily-bible-section-title">
              {t("dailyBible.sections.newTestament")}
              <span>{newTestament?.reference}</span>
            </Typography>
          </AccordionSummary>

          <AccordionDetails>
            <div className="daily-bible-passages">
              {loaded.newTestament &&
                newTestament?.passages.map(({ passageId, chapter }) => (
                  <div className="daily-bible-passage" key={`${passageId}-${versionId}`}>
                    <Typography component="div" className="daily-bible-chapter-title">
                      {t("dailyBible.sections.chapter", { chapter })}
                    </Typography>
                    <BibleTextView
                      reference={passageId}
                      versionId={versionId}
                      fontFamily="serif"
                      fontSize={19}
                      lineHeight={1.8}
                      showVerseNumbers
                      renderNotes
                    />
                  </div>
                ))}
            </div>
          </AccordionDetails>
        </Accordion>

        <Typography className="daily-bible-copyright" variant="caption">
          {version?.copyright}
        </Typography>
      </Paper>
    </main>
  );
};

export const DailyBible = () => {
  const { t } = useTranslation();

  if (!process.env.REACT_APP_YVP_APP_KEY) {
    return (
      <main className="daily-bible-page">
        <Alert severity="warning">{t("dailyBible.errors.missingApiKey")}</Alert>
      </main>
    );
  }

  return <DailyBibleContent />;
};
