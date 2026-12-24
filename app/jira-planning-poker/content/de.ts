import type { LandingContent } from '@/app/landingTypes';

const de: LandingContent = {
  breadcrumb: 'Planning Poker für Jira',
  title: 'Planning Poker für Jira-Issues, ganz ohne Plugin',
  subtitle: 'Exportiere die Issues aus Jira, schätzt sie gemeinsam in einem kostenlosen Raum und nimm die Story Points als CSV wieder mit. Du musst keine App installieren und keinen Admin fragen.',
  sections: [
    {
      blocks: [
        { p: 'Jira hat ein Feld für Story Points, aber keinen Weg, wie ein Team gemeinsam zu ihnen kommt. Die übliche Antwort ist eine Marketplace-App, die ein Administrator installieren muss und für die oft auch noch eine Lizenz und eine Sicherheitsprüfung nötig sind. Diese Seite zeigt den anderen Weg: Scrum Poker Online liest die Datei, die Jira ohnehin exportiert, und schreibt eine, die Jira wieder einlesen kann. Es ist **keine Jira-Integration** und verbindet sich nie mit deiner Jira-Instanz. Genau darum geht es: Es gibt nichts zu installieren und keinen Zugriff zu gewähren.' },
      ],
    },
    {
      title: 'Schritt 1: Issues aus Jira exportieren',
      blocks: [
        { p: 'Öffne in Jira die Issue-Suche (in der deutschen Oberfläche heißen Issues „Vorgänge“) oder den Filter deines Backlogs und grenze das Ergebnis auf das ein, was ihr schätzen wollt, zum Beispiel die noch ungeschätzten Stories des nächsten Sprints. Exportiere das Ergebnis dann als **CSV**. Jeder Export mit den Spalten **Issue key** und **Summary** funktioniert, auch wenn sie in einem deutschen Jira „Vorgangsschlüssel“ und „Zusammenfassung“ heißen; zusätzliche Spalten werden ignoriert.' },
        { p: 'Ihr schätzt nur eine Handvoll Issues? Dann spar dir den Export. Kopiere die Zellen mit Key und Zusammenfassung aus einer beliebigen Tabelle oder tippe die Stories ein, eine pro Zeile, etwa `SHOP-142 Lieferadresse speichern`.' },
      ],
    },
    {
      title: 'Schritt 2: Issues in einen Raum laden',
      blocks: [
        {
          ol: [
            '[Erstelle einen Raum](/) mit deinem Namen. Wähle das Deck, das dein Team für Story Points verwendet, meist Scrum oder Fibonacci.',
            'Wähle im Bereich **Stories** die Option **Datei importieren…** und such die CSV-Datei aus. Der Raum zeigt, wie viele Stories er gefunden und welche Spalten er verwendet hat; bestätige, um sie zur Warteschlange hinzuzufügen.',
            'Teile den Raumlink. Dein Team tritt mit einem Namen bei; niemand braucht ein Konto.',
          ],
        },
        { p: 'Die Datei wird in deinem Browser gelesen. An den Raum geht nur der Text jeder Story, also Key und Zusammenfassung; Beschreibungen, Bearbeiter, Kommentare und alle anderen Spalten bleiben auf deinem Computer. Eine Warteschlange fasst bis zu 100 Stories mit je bis zu 140 Zeichen, längere Zusammenfassungen werden also gekürzt.' },
      ],
    },
    {
      title: 'Schritt 3: Issue-Keys anklickbar machen',
      blocks: [
        { p: 'Öffne die Raumeinstellungen und trag unter **Issue-Link** deine Jira-Adresse ein, mit `{key}` an der Stelle des Keys:' },
        { example: '`https://your-company.atlassian.net/browse/{key}`' },
        { p: 'Von da an ist jeder Key in einer Story, etwa SHOP-142, ein Link, der das Issue in einem neuen Tab öffnet. Jede Person öffnet ihn mit ihrem eigenen Jira-Login, der Raum sieht also nie, was hinter dem Link liegt.' },
      ],
    },
    {
      title: 'Schritt 4: Schätzen',
      blocks: [
        { p: 'Die erste Story in der Warteschlange wird zur aktuellen. Alle wählen eine Karte, die Karten werden gemeinsam aufgedeckt, und der Raum zeigt die Verteilung, den Durchschnitt und einen vorgeschlagenen Wert. Lege nach der Diskussion die **endgültige Schätzung** fest und mach weiter; die nächste Story erscheint von selbst. Stories, die sich als noch nicht reif erweisen, lassen sich überspringen und wandern zurück in die Warteschlange. Der [Leitfaden](/guide) führt durch eine komplette Session, und unter [Konsens beim Schätzen erreichen](/blog/estimation-consensus) geht es um die Runden, in denen die Karten auseinanderliegen.' },
      ],
    },
    {
      title: 'Schritt 5: Story Points zurück nach Jira bringen',
      blocks: [
        { p: 'Wähle im Bereich „Verlauf“ **CSV herunterladen**. Die Datei enthält eine Zeile pro geschätzter Story:' },
        { example: '`Issue key`, `Summary`, `Story Points`, `Final`, `Average`, `Median`, `Votes`' },
        {
          ul: [
            '**Story Points** enthält die endgültige Schätzung, wenn sie eine Zahl ist, und lässt sich damit direkt dem Jira-Feld zuordnen. Bei einer T-Shirt-Größe oder einem „?“ bleibt die Spalte leer, und der Wert steht in **Final**.',
            '**Bei wenigen Issues** geht es am schnellsten, die Zahlen aus dieser Liste in Jira einzutippen.',
            '**Bei vielen** kann der CSV-Import von Jira bestehende Issues aktualisieren, wenn die Spalte Issue key zugeordnet wird. In den meisten Jira-Installationen ist dieser Import Administratoren vorbehalten; schick ihnen also die Datei.',
            '**Fürs Protokoll** liefert „Als Markdown kopieren“ eine Tabelle, die du in eine Confluence-Seite oder in das Planungsticket des Sprints einfügen kannst.',
          ],
        },
      ],
    },
    {
      title: 'Was dieser Weg nicht leistet',
      blocks: [
        {
          ul: [
            'Er schreibt nicht von selbst nach Jira. Der letzte Schritt liegt bei dir.',
            'Er liest keine Beschreibungen, Anhänge oder Akzeptanzkriterien: Die öffnet der Issue-Link in Jira.',
            'Er synchronisiert nicht. Wenn sich das Backlog in Jira ändert, exportiere noch einmal.',
          ],
        },
        { p: 'Wenn dein Team täglich schätzt und die Zahl in dem Moment im Issue stehen soll, in dem die Karten aufgedeckt werden, passt eine Marketplace-App besser. Wenn ihr einmal pro Sprint schätzt und Jira lieber nicht um eine weitere App erweitern wollt, sind das hier fünf Minuten Arbeit, und es kostet nichts.' },
        { p: 'Jira und Confluence sind Marken von Atlassian. Scrum Poker Online ist ein unabhängiges Projekt, steht in keiner Verbindung zu Atlassian und wird von Atlassian weder unterstützt noch empfohlen.' },
      ],
    },
  ],
  faqTitle: 'Häufig gestellte Fragen',
  faq: [
    { q: 'Muss ich in Jira etwas installieren?', a: 'Nein. Du exportierst eine CSV-Datei aus Jira und importierst sie in deinem Browser in einen Raum. Deiner Jira-Instanz wird nichts hinzugefügt, und dafür ist keine Freigabe durch einen Administrator nötig.' },
    { q: 'Bekommt Scrum Poker Online Zugriff auf mein Jira?', a: 'Nein. Es verbindet sich nie mit Jira. Es liest die Datei, die du auswählst, in deinem Browser und sendet nur die Issue-Keys und Zusammenfassungen an den Raum, in dem dein Team ist.' },
    { q: 'Welche Spalten braucht der Import?', a: 'Eine Kopfzeile mit „Issue key“ (oder „Key“) und „Summary“ (oder „Title“); die deutschen Spaltennamen „Vorgangsschlüssel“ und „Zusammenfassung“ werden ebenfalls erkannt. Dateien mit Komma, Semikolon oder Tabulator als Trennzeichen funktionieren alle, ebenso Zellen, die aus einer Tabelle eingefügt werden.' },
    { q: 'Funktioniert das mit Jira Data Center oder mit anderen Trackern?', a: 'Ja. Alles, was eine CSV-Datei mit einer Key- und einer Titelspalte exportieren kann, funktioniert genauso: Jira Cloud und Data Center, Azure DevOps, Linear, GitHub-Issues über eine Tabelle oder eine einfache Liste.' },
    { q: 'Wie lange bleiben die Ergebnisse gespeichert?', a: 'Ein Raum wird eine Stunde, nachdem alle gegangen sind, gelöscht. Behält der Host den Raum, bleiben die letzten 50 Ergebnisse über den privaten Eigentümer-Link verfügbar, sodass sich die CSV-Datei auch später noch herunterladen lässt.' },
  ],
  ctaText: 'Der Export liegt bereit? Öffne einen Raum, importiere die Datei und schick den Link an dein Team. Kostenlos, ohne Registrierung.',
  ctaLabel: 'Kostenlosen Raum erstellen',
  relatedTitle: 'Weiterlesen',
  related: [
    { href: '/guide', label: 'Eine Scrum-Poker-Session Schritt für Schritt leiten' },
    { href: '/blog/remote-sprint-planning', label: 'Sprint-Planung remote durchführen' },
    { href: '/blog/sprint-planning-checklist', label: 'Checkliste für die Sprint-Planung' },
    { href: '/sprint-velocity-calculator', label: 'Sprint-Velocity-Rechner' },
    { href: '/blog/free-scrum-poker-tools', label: 'Kostenlose Scrum-Poker-Tools: Worauf achten?' },
  ],
};

export default de;
